package com.force.pulse.controllers.teams;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.dto.teams.TeamResponse;
import com.force.pulse.services.teamAndPlayer.TeamPlayerQueryService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamQueryController {

    private final TeamPlayerQueryService service;

    @GetMapping
    public ResponseEntity<TeamResponse> getTeams(@RequestParam Long teamId) {
        return service.listTeamMemberByTeamId(teamId);
    }
}
