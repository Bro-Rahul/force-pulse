package com.force.pulse.tournamentTeam.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.tournamentTeam.service.TournamentTeamCommandService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/tournament-team/{tournamentTeamId}")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TournamentTeamCommandController {

    private final TournamentTeamCommandService service;

    @DeleteMapping
    public ResponseEntity<Void> withdraw(@PathVariable Long tournamentTeamId) {
        return service.withdraw(tournamentTeamId);
    }
}
