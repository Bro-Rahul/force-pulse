package com.force.pulse.services.tournamentTeam;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.tournamentTeam.TournamentTeamRegisterationRequest;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.repo.TournamentCategoryRepo;
import com.force.pulse.validators.teamsValidators.TournamentTeamValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamCommandService {

    private final TournamentTeamValidator tournamentTeamValidator;
    private final TournamentCategoryRepo tournamentCategoryRepo;

    public void registerTeamForTournamentCategory(Long tournamentCategoryId,
            TournamentTeamRegisterationRequest registerationRequest, MultipartFile teamBanner) {
        TournamentCategory category = tournamentCategoryRepo.findById(tournamentCategoryId)
                .orElseThrow(() -> new TournamentCategoryNotFoundException("No Such Tournament Category exits "));
        tournamentTeamValidator.validateTeamRegisterationForTournamentCategory(category, registerationRequest);

    }
}
