package com.force.pulse.services.auth;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.auth.LoginRequest;
import com.force.pulse.dto.auth.LoginResponse;
import com.force.pulse.exceptions.auth.authExceptions.JWTTokenException;
import com.force.pulse.mappers.UsersMapper;
import com.force.pulse.models.Users;
import com.force.pulse.repo.UsersRepo;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsersRepo usersRepo;
    private final UsersMapper usersMapper;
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
                user.setGoogleId(payload.getSubject());
                usersRepo.save(user);
                return ResponseEntity
                        .ok(usersMapper.toAuthenticatedResponse(user, authToken));
            }
            return ResponseEntity
                    .ok(usersMapper.toAuthenticatedResponse(user, authToken));

        } catch (GeneralSecurityException | IOException e) {
            throw new JWTTokenException(e.getMessage());
        }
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
