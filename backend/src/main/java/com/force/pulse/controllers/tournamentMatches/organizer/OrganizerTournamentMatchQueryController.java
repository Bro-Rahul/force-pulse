package com.force.pulse.controllers.tournamentMatches.organizer;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.dto.tournamentMatches.TournamentMatchResponse;
import com.force.pulse.services.tournamentMatch.OrganizerTournamentMatchQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/organize/tournaments/{tournamentId}/match")
@Tag(name = "Tournament Matches", description = "APIs for managing tournament matches")
@RequiredArgsConstructor
public class OrganizerTournamentMatchQueryController {

    private final OrganizerTournamentMatchQueryService service;

    @GetMapping
    public ResponseEntity<List<TournamentMatchResponse>> listAllTournamentMatches(@PathVariable Long tournamentId) {
        return service.listAllTournamentMatches(tournamentId);
    }
}