package com.force.pulse.controllers.tournamentCategories.organizer;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.dto.tournamentCategories.TournamentCategoryResponse;
import com.force.pulse.services.tournamentCategory.organizer.OrganizerTournamentCategoryQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/organize/tournaments/{tournamentId}/categories")
@Tag(name = "Tournament Categories", description = "APIs for managing tournament categories")
@RequiredArgsConstructor
public class OrganizerTournamentCategoryQueryController {

    private final OrganizerTournamentCategoryQueryService service;

    @GetMapping
    public ResponseEntity<List<TournamentCategoryResponse>> listAllTournamentCategories(
            @PathVariable Long tournamentId) {
        return service.listAllTournamentCategories(tournamentId);
    }

}