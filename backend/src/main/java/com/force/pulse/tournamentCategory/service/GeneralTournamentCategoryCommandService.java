package com.force.pulse.tournamentCategory.service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.service.TournamentTeamCommandService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandService {

    private final TournamentTeamCommandService tournamentTeamCommandService;

    private final TournamentCategoryRepo tournamentCategoryRepo;

    public ResponseEntity<Void> registerTeamForTournament(
            String tournamentSlug,
            String categorySlug,
            TournamentTeamRegisterationRequest teamRegisterationRequest,
            MultipartFile teamBaner) {

        return tournamentTeamCommandService.registerTeamForTournamentCategory(tournamentSlug, categorySlug,
                teamRegisterationRequest,
                teamBaner);

    }

    public ResponseEntity<TournamentCategoryResponse> getCategoryDetail(String slug, String categorySlug) {
        TournamentCategoryResponse category = tournamentCategoryRepo
                .findLiveTournamentCategoryDetailBySlug(slug, categorySlug)
                .orElse(null);
        return ResponseEntity.ok(category);
    }
}
