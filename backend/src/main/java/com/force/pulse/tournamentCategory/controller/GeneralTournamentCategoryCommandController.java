package com.force.pulse.tournamentCategory.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.tournamentCategory.service.GeneralTournamentCategoryCommandService;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/tournament")
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandController {

    private final GeneralTournamentCategoryCommandService service;

    @PostMapping("/{tournamentCategoryId}/register")
    public ResponseEntity<Void> registerTournamentCategory(
            @PathVariable Long tournamentCategoryId,
            @Valid @RequestPart("teamDetails") TournamentTeamRegisterationRequest request, MultipartFile teamBanner) {

        return service.registerTeamForTournament(tournamentCategoryId, request, teamBanner);
    }
}
