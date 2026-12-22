package com.force.pulse.tournamentCategory.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizerTournamentCategoryQueryService {

    private final TournamentCategoryRepo repo;

    public ResponseEntity<List<TournamentCategoryResponse>> listAllTournamentCategories(String slug) {
        return ResponseEntity.ok(repo.findAllTournamentCategoriesByTournamentSlug(slug));
    }

}
