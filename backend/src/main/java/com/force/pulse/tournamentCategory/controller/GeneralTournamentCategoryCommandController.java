package com.force.pulse.tournamentCategory.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.service.GeneralTournamentCategoryCommandService;
import com.force.pulse.tournamentTeam.dto.TeamRegisterationRequest;
import com.force.pulse.tournamentTeam.dto.TeamRegisterationResponse;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/tournaments/{tournamentSlug}/{categorySlug}")
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandController {

    private final GeneralTournamentCategoryCommandService service;

    /** For people without a team yet: creates the team and its players, and enters it in this category. */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/register-team")
    public ResponseEntity<TeamRegisterationResponse> registerNewTeam(
            @PathVariable String tournamentSlug,
            @PathVariable String categorySlug,
            @Valid @RequestBody TeamRegisterationRequest request) {
        return service.registerNewTeam(tournamentSlug, categorySlug, request);
    }

    /** Enters a team that already exists. */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/register")
    public ResponseEntity<Void> registerTournamentCategory(
            @PathVariable String tournamentSlug,
            @PathVariable String categorySlug,
            @Valid @RequestBody TournamentTeamRegisterationRequest request) {

        return service.registerTeamForTournament(tournamentSlug, categorySlug, request);
    }

    @GetMapping
    public ResponseEntity<TournamentCategoryResponse> getTournamentCategoryDetail(
            @PathVariable String tournamentSlug,
            @PathVariable String categorySlug) {

        return service.getCategoryDetail(tournamentSlug, categorySlug);
    }
}
