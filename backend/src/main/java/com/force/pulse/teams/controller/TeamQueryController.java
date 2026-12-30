package com.force.pulse.teams.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.teams.dto.TeamDetailsResponse;
import com.force.pulse.teams.dto.TeamResponse;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.teams.service.TeamPlayerQueryService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamQueryController {

    private final TeamPlayerQueryService service;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<TeamDetailsResponse>> listPlayerTeams(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return ResponseEntity.ok(service.listPlayerTeam(userDetails.getUserId()));
    }

    @GetMapping("/{teamSlug}")
    public ResponseEntity<TeamResponse> getTeamDetails(@PathVariable String teamSlug) {
        return ResponseEntity.ok(service.getTeamDetail(teamSlug));
    }
}
