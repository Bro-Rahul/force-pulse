package com.force.pulse.users.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.users.dto.UserProfileDTO;
import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.users.service.UserProfileQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping(ApiRoutes.USER_PROFILE)
@PreAuthorize("isAuthenticated()")
@Tag(name = "Player Profile View", description = "Player Profile")
@RequiredArgsConstructor
public class UserProfileQueryController {

    private final UserProfileQueryService service;

    @GetMapping
    public ResponseEntity<UserProfileDTO> getPersonalDetails(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return ResponseEntity.ok(service.userProfile(userDetails.getUserId()));
    }

    @GetMapping("/sports-roles")
    public ResponseEntity<List<SportsRoleDTO>> getPlayerSportsAndRoles(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return ResponseEntity.ok(service.getUserSportsAndRoles(userDetails.getUserId()));
    }
}
