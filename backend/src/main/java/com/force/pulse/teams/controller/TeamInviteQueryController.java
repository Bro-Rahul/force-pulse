package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.teams.dto.TeamInviteResponse;
import com.force.pulse.teams.service.TeamInviteService;

import lombok.RequiredArgsConstructor;

/** Looking up a personal invite link. */
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TeamInviteQueryController {

    private final TeamInviteService service;

    /** Open to signed-out visitors, so they can see which team it is for before they sign in. */
    @GetMapping("/invites/{token}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<TeamInviteResponse> getInvite(@PathVariable String token) {
        return ResponseEntity.ok(service.getInvite(token));
    }
}
