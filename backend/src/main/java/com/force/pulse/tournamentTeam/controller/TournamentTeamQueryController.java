package com.force.pulse.tournamentTeam.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.force.pulse.auth.security.CustomUserDetails;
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

    /** The signed-in user's tournament teams. */
    @GetMapping("/tournament-team/mine")
    public ResponseEntity<List<TournamentEntryResponse>> listUserEntries(
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(service.listUserEntries(user.getUserId()));
    }

    @GetMapping("/teams/{teamId}/entries")
    public ResponseEntity<List<TournamentEntryResponse>> listTeamEntries(@PathVariable Long teamId) {
        return ResponseEntity.ok(service.listTeamEntries(teamId));
    }

    @GetMapping(ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/entries")
    public ResponseEntity<List<TournamentEntryResponse>> listTournamentEntries(@PathVariable String slug) {
        return ResponseEntity.ok(service.listTournamentEntries(slug));
    }

    /** Every team in a published or finished tournament. Open to everyone. */
    @GetMapping(ApiRoutes.TOURNAMENTS + "/{slug}/teams")
    @PreAuthorize("permitAll()")
    public ResponseEntity<List<TournamentEntryResponse>> listPublicTeams(@PathVariable String slug) {
        return ResponseEntity.ok(service.listPublicTeams(slug));
    }

    @GetMapping(ApiRoutes.TOURNAMENTS + "/{slug}/teams/{tournamentTeamId}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<TournamentEntryResponse> getPublicTeam(@PathVariable String slug,
            @PathVariable Long tournamentTeamId) {
        return ResponseEntity.ok(service.getPublicTeam(slug, tournamentTeamId));
    }

    /** Open to signed-out visitors, so they can see which team a code is for before they sign in. */
    @GetMapping("/tournament-team/join/{joinCode}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<TournamentEntryResponse> getTeamToJoin(@PathVariable String joinCode) {
        return ResponseEntity.ok(service.getTeamToJoin(joinCode));
    }
}
