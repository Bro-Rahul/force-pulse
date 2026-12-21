package com.force.pulse.controllers.teams;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.dto.teams.TeamDetailsResponse;
import com.force.pulse.dto.teams.TeamResponse;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.services.teamAndPlayer.TeamPlayerQueryService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamQueryController {

    private final TeamPlayerQueryService service;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<TeamDetailsResponse>> getPlayersTeam(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return service.listPlayerTeam(userDetails.getUserId());
    }

    @GetMapping("/{teamSlug}")
    public ResponseEntity<TeamResponse> getTeamDetails(@PathVariable String teamSlug) {
        return service.getTeamDetail(teamSlug);
    }

}
