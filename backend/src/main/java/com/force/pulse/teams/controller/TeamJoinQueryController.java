package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.teams.dto.TeamJoinPreviewResponse;
import com.force.pulse.teams.service.TeamJoinService;

import lombok.RequiredArgsConstructor;

/** Looking up a team by its team code. */
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TeamJoinQueryController {

    private final TeamJoinService service;

    /** Open to signed-out visitors, so they can see which team it is before they sign in. */
    @GetMapping("/join/preview")
    @PreAuthorize("permitAll()")
    public ResponseEntity<TeamJoinPreviewResponse> previewTeam(@RequestParam String teamCode) {
        return ResponseEntity.ok(service.previewTeam(teamCode));
    }
}
