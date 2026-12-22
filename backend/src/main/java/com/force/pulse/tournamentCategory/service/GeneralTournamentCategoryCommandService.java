package com.force.pulse.tournamentCategory.service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.service.TournamentTeamCommandService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandService {

    private final TournamentTeamCommandService tournamentTeamCommandService;

    public ResponseEntity<Void> registerTeamForTournament(
            Long tournamentCategoryId,
            TournamentTeamRegisterationRequest teamRegisterationRequest) {

        return tournamentTeamCommandService.registerTeamForTournamentCategory(tournamentCategoryId,
                teamRegisterationRequest);

    }
}
