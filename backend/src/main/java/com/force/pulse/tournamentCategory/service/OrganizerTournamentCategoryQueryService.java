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

    public ResponseEntity<List<TournamentCategoryResponse>> listAllTournamentCategories(Long tournamentId) {
        return ResponseEntity.ok(repo.findAllTournamentCategoriesByTournamentId(tournamentId));
    }

}
