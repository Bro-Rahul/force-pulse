package com.force.pulse.controllers.tournamentMatches.organizer;

import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.dto.tournamentMatches.CreateTournamentMatchRequest;
import com.force.pulse.services.tournamentMatch.OrganizerTournamentMatchCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@RestController
@RequestMapping("/organize/tournaments/{tournamentId}/match")
@RequiredArgsConstructor
@Tag(name = "Tournament Organizer Manage Tournament Matches ", description = "Organizer can update the tournament matches")
public class OrganizerTournamentMatchCommandController {

    private final OrganizerTournamentMatchCommandService service;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> createTournamentMatch(@Valid @RequestBody CreateTournamentMatchRequest request,
            @PathVariable Long tournamentId) {
        return service.createTournamentMatch(request, tournamentId);
    }

    @PatchMapping("/{matchId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> updateTournamentMatchDetail(@RequestBody CreateTournamentMatchRequest request,
            @PathVariable Long tournamentId, @PathVariable Long matchId) {

        return service.updateTournamentMatchDetails(request, tournamentId, matchId);

    }

    @DeleteMapping("/{matchId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteTournamentMatch(@PathVariable Long tournamentId, @PathVariable Long matchId) {
        return service.deleteMatchById(tournamentId, matchId);
    }

}