package com.force.pulse.services.teams;

import org.springframework.stereotype.Service;

import com.force.pulse.dto.teams.tournamentRegisteration.TeamRegisterationRequest;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryFullException;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.repo.TournamentCategoryRepo;
import com.force.pulse.validators.teamsValidators.TeamRegisterationValidator;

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
