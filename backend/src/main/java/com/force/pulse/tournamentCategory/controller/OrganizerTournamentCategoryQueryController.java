package com.force.pulse.tournamentCategory.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.service.OrganizerTournamentCategoryQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/organize/tournaments/{slug}/categories")
@Tag(name = "Tournament Categories", description = "APIs for managing tournament categories")
@RequiredArgsConstructor
public class OrganizerTournamentCategoryQueryController {

    private final OrganizerTournamentCategoryQueryService service;

    @GetMapping
    public ResponseEntity<List<TournamentCategoryResponse>> listAllTournamentCategories(
            @PathVariable String slug) {
        return service.listAllTournamentCategories(slug);
    }

    @GetMapping("/{categorySlug}")
    public ResponseEntity<TournamentCategoryResponse> getTournamentCategory(
            @PathVariable String slug, @PathVariable String categorySlug) {
        return service.getTournamentCategory(slug, categorySlug);
    }

}