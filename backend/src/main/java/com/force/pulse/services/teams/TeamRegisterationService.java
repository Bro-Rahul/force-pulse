package com.force.pulse.services.teams;

import java.util.List;

import org.springframework.stereotype.Service;

import com.force.pulse.dto.teams.TeamRegisterationRequest;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.repo.TournamentCategoryRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamRegisterationService {

    private final TournamentCategoryRepo repo;

    public void registerTeamToTournament(Long tournamentSportId,
            List<TeamRegisterationRequest> playerRegisterationRequests) {
        TournamentCategory category = repo.findById(tournamentSportId)
                .orElseThrow(
                        () -> new TournamentCategoryNotFoundException("No Such Sports Category in the tournament "));
        category.getTotalTeams();

    }
}
