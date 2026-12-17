package com.force.pulse.controllers.auth;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.auth.RegisterOnBoardingRequest;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.services.auth.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping(ApiRoutes.AUTH_ONBOARDING)
@RequiredArgsConstructor
public class RegisterOnboardingCommandController {

    private final AuthService authService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> postMethodName(@Valid @RequestBody RegisterOnBoardingRequest onBoardingRequest,
            Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        authService.handleUserOnBoarding(onBoardingRequest, userDetails.getUserId());
        return ResponseEntity.noContent().build();
    }

}
