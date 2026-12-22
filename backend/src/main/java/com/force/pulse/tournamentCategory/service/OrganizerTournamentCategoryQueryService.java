package com.force.pulse.tournamentCategory.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizerTournamentCategoryQueryService {

    private final TournamentCategoryRepo repo;

    public ResponseEntity<List<TournamentCategoryResponse>> listAllTournamentCategories(String slug) {
        return ResponseEntity.ok(repo.findAllTournamentCategoriesByTournamentSlug(slug));
    }

    public ResponseEntity<TournamentCategoryResponse> getTournamentCategory(String slug, String categorySlug) {
        return ResponseEntity.ok(repo.findTournamentCategoryDetailBySlug(slug, categorySlug)
                .orElseThrow(() -> new TournamentCategoryNotFoundException(
                        "No Such Tournament Category Found in this tournament")));
    }

}
