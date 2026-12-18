package com.force.pulse.controllers.profile;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.profile.EditUserProfileRequest;
import com.force.pulse.dto.sportsRoles.AddSportsRoleRequest;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.services.profile.UserProfileCommandService;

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

        return service.addPlayerSports(userDetails.getUserId(), addSportsRoleRequest);
    }

    @PatchMapping
    public ResponseEntity<Void> editPlayerProfile(
            Authentication authentication,
            @Valid @RequestBody EditUserProfileRequest request) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        return service.editUserProfile(userDetails.getUserId(), request);
    }
}
