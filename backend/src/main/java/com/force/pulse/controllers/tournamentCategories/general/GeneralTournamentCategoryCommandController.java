package com.force.pulse.controllers.tournamentCategories.general;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.teams.tournamentRegisteration.TeamRegisterationRequest;
import com.force.pulse.services.tournamentCategory.general.GeneralTournamentCategoryCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping(ApiRoutes.TOURNAMENTS)
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandController {

    private final GeneralTournamentCategoryCommandService service;

    @PostMapping("{tournamentCategoryId}/register")
    public ResponseEntity<Void> registerTeamIntoTournamentCategory(
            @PathVariable Long tournamentCategoryId,
            @Valid @RequestPart("team") TeamRegisterationRequest teamRegisterationRequest,
            @Valid @RequestPart("teamBanner") MultipartFile teamBanner) {

        return service.registerTeamToCategory(teamRegisterationRequest, teamBanner);
    }
}
