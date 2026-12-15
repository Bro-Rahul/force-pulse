package com.force.pulse.controllers.profile;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.dto.sportsRoles.AddSportsRoleRequest;
import com.force.pulse.models.CustomUserDetails;
import com.force.pulse.services.profile.UserProfileCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/user/profile")
@RequiredArgsConstructor
public class UserProfileCommandController {

    private final UserProfileCommandService service;

    @PatchMapping("/sports-roles")
    public ResponseEntity<Void> editUserSportsRoles(
            Authentication authentication,
            @Valid @RequestBody AddSportsRoleRequest addSportsRoleRequest) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        return service.addPlayerSports(userDetails.getUserId(), addSportsRoleRequest);
    }

}
