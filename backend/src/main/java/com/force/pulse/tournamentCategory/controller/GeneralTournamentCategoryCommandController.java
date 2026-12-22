package com.force.pulse.tournamentCategory.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.tournamentCategory.service.GeneralTournamentCategoryCommandService;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/tournament")
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandController {

    private final GeneralTournamentCategoryCommandService service;

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/{tournamentCategoryId}/register")
    public ResponseEntity<Void> registerTournamentCategory(
            @PathVariable Long tournamentCategoryId,
            @Valid @RequestBody TournamentTeamRegisterationRequest request) {

        return service.registerTeamForTournament(tournamentCategoryId, request);
    }
}
