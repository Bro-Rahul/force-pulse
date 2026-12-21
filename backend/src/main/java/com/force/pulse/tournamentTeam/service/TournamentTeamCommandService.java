package com.force.pulse.tournamentTeam.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.validator.TournamentTeamValidator;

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
