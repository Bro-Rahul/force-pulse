package com.force.pulse.controllers.tournamentCategories.organizer;

import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.dto.tournamentCategories.CreateTournamentCategoryRequest;
import com.force.pulse.services.tournamentCategory.organizer.OrganizerTournamentCategoryCommandService;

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
@RequestMapping("/organize/tournaments/{tournamentId}/categories")
@RequiredArgsConstructor
@Tag(name = "Tournament Organizer Manage Tournament Categories ", description = "Organizer can update the tournament categories")
public class OrganizerTournamentCategoryCommandController {

    private final OrganizerTournamentCategoryCommandService service;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> createTournamentCategory(@Valid @RequestBody CreateTournamentCategoryRequest request,
            @PathVariable Long tournamentId) {
        return service.createTournamentCategory(request, tournamentId);
    }

    @PatchMapping("/{categoryId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> updateTournamentCategoryDetail(@RequestBody CreateTournamentCategoryRequest request,
            @PathVariable Long tournamentId, @PathVariable Long categoryId) {

        return service.updateTournamentCategoryDetails(request, tournamentId, categoryId);

    }

    @DeleteMapping("/{categoryId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteTournamentCategory(@PathVariable Long tournamentId,
            @PathVariable Long categoryId) {
        return service.deleteCategoryById(tournamentId, categoryId);
    }

}