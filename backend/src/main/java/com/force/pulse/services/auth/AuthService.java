package com.force.pulse.services.auth;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.dto.auth.LoginRequest;
import com.force.pulse.dto.auth.LoginResponse;
import com.force.pulse.dto.auth.RegisterOnBoardingRequest;
import com.force.pulse.exceptions.auth.authExceptions.JWTTokenException;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.mappers.OnBoardingMapper;
import com.force.pulse.mappers.UsersMapper;
import com.force.pulse.models.users.Users;
import com.force.pulse.repo.UsersRepo;
import com.force.pulse.services.sportsRoles.SportsRolesCommandService;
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
            Optional<Users> optionalUser = repo.findByEmail(payload.getEmail());
            String authToken = jwtService.generateToken(payload.getEmail());
            if (optionalUser.isEmpty()) {
                Users user = createNewUser(payload);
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

        onBoardingMapper.updatePlayerInfo(onBoardingRequest.getPersonalDetail(), user);
        onBoardingMapper.updatePlayerLocation(onBoardingRequest.getLocationDetail(), user);
        sportsRolesCommandService.setSportsRoles(onBoardingRequest.getPlayerSportsRolesIds(), user);
        user.setProfileCreated(true);
        usersRepo.save(user);

    }

    private Users createNewUser(GoogleIdToken.Payload payload) {

        String googleId = payload.getSubject();
        String email = payload.getEmail();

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
