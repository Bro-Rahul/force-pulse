package com.force.pulse.controllers.profile;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.profile.UserProfileDTO;
import com.force.pulse.dto.sportsRoles.SportsRoleDTO;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.services.profile.UserProfileQueryService;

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
        return service.userProfile(userDetails.getUserId());
    }

    @GetMapping("/sports-roles")
    public ResponseEntity<List<SportsRoleDTO>> getPlayerSportsAndRoles(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return service.getUserSportsAndRoles(userDetails.getUserId());
    }
}
