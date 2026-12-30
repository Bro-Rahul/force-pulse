package com.force.pulse.users.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.users.dto.EditUserProfileRequest;
import com.force.pulse.sportsRoles.dto.AddSportsRoleRequest;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.users.service.UserProfileCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping(ApiRoutes.USER_PROFILE)
@RequiredArgsConstructor
@Tag(name = "Player Profile View", description = "Player Profile edits")
@PreAuthorize("isAuthenticated()")
public class UserProfileCommandController {

    private final UserProfileCommandService service;

    @PatchMapping("/sports-roles")
    public ResponseEntity<Void> editUserSportsRoles(
            Authentication authentication,
            @Valid @RequestBody AddSportsRoleRequest addSportsRoleRequest) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        service.addPlayerSports(userDetails.getUserId(), addSportsRoleRequest);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping
    public ResponseEntity<Void> editPlayerProfile(
            Authentication authentication,
            @Valid @RequestBody EditUserProfileRequest request) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        service.editUserProfile(userDetails.getUserId(), request);
        return ResponseEntity.noContent().build();
    }
}