package com.force.pulse.tournamentTeam.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournamentTeam.dto.AddTeamByCodeRequest;
import com.force.pulse.tournamentTeam.dto.JoinCodeResponse;
import com.force.pulse.tournamentTeam.dto.TournamentEntryResponse;
import com.force.pulse.tournamentTeam.dto.UpdateLineUpRequest;
import com.force.pulse.tournamentTeam.dto.TournamentTeamDetailsRequest;
import com.force.pulse.tournamentTeam.service.TournamentTeamCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TournamentTeamCommandController {

    private static final String TOURNAMENT_TEAM = "/tournament-team/{tournamentTeamId}";

    private final TournamentTeamCommandService service;

    /** For organisers: makes a team that exists only in this tournament. */
    @PostMapping(ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/teams")
    public ResponseEntity<TournamentEntryResponse> addNewTeam(@PathVariable String slug,
            @Valid @RequestBody TournamentTeamDetailsRequest request) {
        return service.addNewTeam(slug, request);
    }

    /** For organisers: adds an existing team, with its admin. */
    @PostMapping(ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/teams/by-code")
    public ResponseEntity<TournamentEntryResponse> addTeamByCode(@PathVariable String slug,
            @Valid @RequestBody AddTeamByCodeRequest request) {
        return service.addTeamByCode(slug, request);
    }

    @PatchMapping(TOURNAMENT_TEAM)
    public ResponseEntity<Void> updateDetails(@PathVariable Long tournamentTeamId,
            @Valid @RequestBody TournamentTeamDetailsRequest request) {
        return service.updateDetails(tournamentTeamId, request);
    }

    @PatchMapping(TOURNAMENT_TEAM + "/banner")
    public ResponseEntity<Void> updateBanner(@PathVariable Long tournamentTeamId,
            @RequestPart("teamBanner") MultipartFile banner) {
        return service.updateBanner(tournamentTeamId, banner);
    }

    /** Replaces the whole line-up. */
    @PutMapping(TOURNAMENT_TEAM + "/players")
    public ResponseEntity<Void> updateLineUp(@PathVariable Long tournamentTeamId,
            @Valid @RequestBody UpdateLineUpRequest request) {
        return service.updateLineUp(tournamentTeamId, request);
    }

    /** Adds the signed-in player to the team that has this code. */
    @PostMapping("/tournament-team/join/{joinCode}")
    public ResponseEntity<TournamentEntryResponse> join(@PathVariable String joinCode,
            @AuthenticationPrincipal CustomUserDetails user) {
        return service.join(joinCode, user.getUserId());
    }

    @PostMapping(TOURNAMENT_TEAM + "/join-code/reset")
    public ResponseEntity<JoinCodeResponse> resetJoinCode(@PathVariable Long tournamentTeamId) {
        return service.resetJoinCode(tournamentTeamId);
    }

    @DeleteMapping(TOURNAMENT_TEAM)
    public ResponseEntity<Void> withdraw(@PathVariable Long tournamentTeamId) {
        return service.withdraw(tournamentTeamId);
    }
}
