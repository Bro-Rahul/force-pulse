package com.force.pulse.tournamentTeam.service;

import org.springframework.stereotype.Service;

import com.force.pulse.tournamentTeam.dto.TeamRegisterationRequest;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryFullException;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.validator.TeamRegisterationValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamRegisterationService {

    private final TournamentCategoryRepo repo;
    private final TeamRegisterationValidator validator;

    public void registerTeamToTournament(Long tournamentCategoryId,
            TeamRegisterationRequest teamRegisterationRequest) {
        TournamentCategory category = repo.findById(tournamentCategoryId)
                .orElseThrow(
                        () -> new TournamentCategoryNotFoundException("No Such Sports Category in this tournament "));
        // here read the tournament category register teams from the redis
        Integer totalRegisterTeams = category.getParticipatedTeams().size();
        if (category.getTotalTeams() < totalRegisterTeams)
            throw new TournamentCategoryFullException(
                    "This tournament Category is full can't accept the new registerations");
        validator.validateTeamRegisterationForTournamentCategory(category, teamRegisterationRequest);
        // lock this slot in redis for some

        System.out.println("total teams register" + totalRegisterTeams);

    }
}
