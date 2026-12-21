package com.force.pulse.tournamentTeam.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.teams.dto.AddTeamMemberToTeamRequest;
import com.force.pulse.teams.dto.RemoveTeamMemberFromTeamRequest;
import com.force.pulse.tournamentTeam.service.TournamentTeamManagerService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/tournament-team/{tournamentTeamId}")
@RequiredArgsConstructor
public class TournamentTeamCommandController {

    private final TournamentTeamManagerService managerService;

    @PatchMapping("/remove-player")
    public ResponseEntity<Void> removeTeamMember(@PathVariable Long tournamentTeamId,
            RemoveTeamMemberFromTeamRequest request) {
        return managerService.removeTeamMember(request);
    }

    @PatchMapping("/add-player")
    public ResponseEntity<Void> addPlayerToTeam(@PathVariable Long tournamentTeamId,
            AddTeamMemberToTeamRequest request) {
        return managerService.addTeamMemberToTeam(request);
    }
}
