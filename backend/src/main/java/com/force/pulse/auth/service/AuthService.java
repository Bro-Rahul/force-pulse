package com.force.pulse.auth.service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Locale;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.auth.dto.LoginRequest;
import com.force.pulse.auth.dto.LoginResponse;
import com.force.pulse.auth.dto.RegisterOnBoardingRequest;
import com.force.pulse.auth.exception.JWTTokenException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.auth.mapper.OnBoardingMapper;
import com.force.pulse.users.mapper.UsersMapper;
import com.force.pulse.common.validation.PhoneNumbers;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;
import com.force.pulse.sportsRoles.service.SportsRolesCommandService;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsersRepo usersRepo;
    private final OnBoardingMapper onBoardingMapper;
    private final UsersMapper usersMapper;
    private final SportsRolesCommandService sportsRolesCommandService;
    private final GoogleIdTokenVerifier verifier;
    private final JwtService jwtService;
    private final UsersRepo repo;

    public ResponseEntity<LoginResponse> loginUser(LoginRequest request) {
        String idTokenString = request.getGoogleIdToken();

        try {
            GoogleIdToken token = verifier.verify(idTokenString);
            if (token == null) {
                throw new JWTTokenException("Google ID token is invalid or expired");
            }
            GoogleIdToken.Payload payload = token.getPayload();
            if (payload == null) {
                throw new JWTTokenException("Token Does't have an payload to verify");
            }
            if (!Boolean.TRUE.equals(payload.getEmailVerified())) {
                throw new JWTTokenException("This email is not verified by the google");
            }
            // Saved in lower case, so one person can't end up with two accounts.
            String email = payload.getEmail().toLowerCase(Locale.ROOT);
            Optional<Users> optionalUser = repo.findByEmail(email);
            String authToken = jwtService.generateToken(email);
            if (optionalUser.isEmpty()) {
                Users user = createNewUser(payload, email);
                Users newUser = usersRepo.save(user);
                return ResponseEntity
                        .ok(usersMapper.toAuthenticatedResponse(newUser, authToken));
            }
            Users user = optionalUser.get();
            if (user.getGoogleId() == null) {
                String pictureUrl = (String) payload.get("picture");
                user.setGoogleId(payload.getSubject());
                user.setAvatarUrl(pictureUrl);
                usersRepo.save(user);
                return ResponseEntity
                        .ok(usersMapper.toAuthenticatedResponse(user, authToken));
            }
            return ResponseEntity
                    .ok(usersMapper.toAuthenticatedResponse(user, authToken));

        } catch (GeneralSecurityException | IOException e) {
            throw new JWTTokenException(e.getMessage());
        } catch (IllegalArgumentException e) {
            throw new JWTTokenException("Malformed Google ID token");
        }
    }

    @Transactional
    public void handleUserOnBoarding(RegisterOnBoardingRequest onBoardingRequest, Long userId) {
        Users user = repo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with this credencials"));

        // Checked before the user is changed: the query would save a duplicate number first.
        var location = onBoardingRequest.getLocationDetail();
        location.setPhoneNumber(PhoneNumbers.require(location.getPhoneNumber()));
        if (repo.existsByPhoneNumberAndIdNot(location.getPhoneNumber(), userId))
            throw new IllegalArgumentException("Another account already uses this phone number");

        onBoardingMapper.updatePlayerInfo(onBoardingRequest.getPersonalDetail(), user);
        onBoardingMapper.updatePlayerLocation(onBoardingRequest.getLocationDetail(), user);
        sportsRolesCommandService.setSportsRoles(onBoardingRequest.getPlayerSportsRolesIds(), user);
        user.setProfileCreated(true);
        usersRepo.save(user);

    }

    private Users createNewUser(GoogleIdToken.Payload payload, String email) {

        String googleId = payload.getSubject();

        String fullName = (String) payload.get("name");
        String firstName = (String) payload.get("given_name");
        String pictureUrl = (String) payload.get("picture");

        Users newUser = new Users();
        newUser.setEmail(email);
        newUser.setGoogleId(googleId);
        newUser.setAvatarUrl(pictureUrl);
        if (fullName != null) {
            newUser.setUsername(fullName);
            return newUser;
        }
        if (firstName != null) {
            newUser.setUsername(firstName);
            return newUser;
        }
        newUser.setUsername(email);

        return newUser;

    }

}
