package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.service.TeamJoinService;

import lombok.RequiredArgsConstructor;

/** Joining a team with its team code, which works for anyone. For one player's own link, see TeamInviteCommandController. */
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TeamJoinCommandController {

    private final TeamJoinService service;

    /** Adds the signed-in user to the team. */
    @PostMapping("/join")
    public ResponseEntity<TeamSlugResponse> joinTeam(@RequestParam String teamCode,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(service.joinTeam(teamCode, user.getUserId()));
    }

    /** Team admin only. */
    @PostMapping("/{teamId}/team-code/reset")
    public ResponseEntity<Void> resetTeamCode(@PathVariable Long teamId) {
        service.resetTeamCode(teamId);
        return ResponseEntity.noContent().build();
    }
}
