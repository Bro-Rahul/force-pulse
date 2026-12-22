package com.force.pulse.tournamentTeam.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournamentTeam.dto.TournamentEntryResponse;
import com.force.pulse.tournamentTeam.service.TournamentTeamQueryService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TournamentTeamQueryController {

    private final TournamentTeamQueryService service;

    @GetMapping("/teams/{teamId}/entries")
    public ResponseEntity<List<TournamentEntryResponse>> listTeamEntries(@PathVariable Long teamId) {
        return service.listTeamEntries(teamId);
    }

    @GetMapping(ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/entries")
    public ResponseEntity<List<TournamentEntryResponse>> listTournamentEntries(@PathVariable String slug) {
        return service.listTournamentEntries(slug);
    }
}
