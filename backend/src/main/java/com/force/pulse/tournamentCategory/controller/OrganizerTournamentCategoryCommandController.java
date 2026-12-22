package com.force.pulse.tournamentCategory.controller;

import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.tournamentCategory.dto.CreateTournamentCategoryRequest;
import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.service.OrganizerTournamentCategoryCommandService;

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
@RequestMapping("/organize/tournaments/{slug}/categories")
@RequiredArgsConstructor
@Tag(name = "Tournament Organizer Manage Tournament Categories ", description = "Organizer can update the tournament categories")
public class OrganizerTournamentCategoryCommandController {

    private final OrganizerTournamentCategoryCommandService service;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> createTournamentCategory(@Valid @RequestBody CreateTournamentCategoryRequest request,
            @PathVariable String slug) {
        return service.createTournamentCategory(request, slug);
    }

    @PatchMapping("/{categorySlug}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<TournamentCategoryResponse> updateTournamentCategoryDetail(
            @Valid @RequestBody CreateTournamentCategoryRequest request,
            @PathVariable String slug, @PathVariable String categorySlug) {

        return service.updateTournamentCategoryDetails(request, slug, categorySlug);

    }

    @DeleteMapping("/{categorySlug}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteTournamentCategory(@PathVariable String slug,
            @PathVariable String categorySlug) {
        return service.deleteCategoryBySlug(slug, categorySlug);
    }

}