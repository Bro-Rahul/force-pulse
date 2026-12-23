package com.force.pulse.tournamentCategory.service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.dto.TeamRegisterationRequest;
import com.force.pulse.tournamentTeam.dto.TeamRegisterationResponse;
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
            TournamentTeamRegisterationRequest teamRegisterationRequest) {

        return tournamentTeamCommandService.registerTeamForTournamentCategory(tournamentSlug, categorySlug,
                teamRegisterationRequest);
    }

    public ResponseEntity<TeamRegisterationResponse> registerNewTeam(String tournamentSlug, String categorySlug,
            TeamRegisterationRequest request) {
        return tournamentTeamCommandService.registerNewTeam(tournamentSlug, categorySlug, request);
    }

    /** Only categories of published tournaments are public. */
    public ResponseEntity<TournamentCategoryResponse> getCategoryDetail(String slug, String categorySlug) {
        return ResponseEntity.ok(tournamentCategoryRepo.findLiveTournamentCategoryDetailBySlug(slug, categorySlug)
                .orElseThrow(() -> new TournamentCategoryNotFoundException(
                        "No Such Tournament Category Found in this tournament")));
    }
}
