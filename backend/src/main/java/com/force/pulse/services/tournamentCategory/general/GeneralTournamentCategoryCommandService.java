package com.force.pulse.services.tournamentCategory.general;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.teams.tournamentRegisteration.TeamRegisterationRequest;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.models.tournaments.TournamentTeams;
import com.force.pulse.repo.TournamentCategoryRepo;
import com.force.pulse.repo.TournamentTeamRepo;
import com.force.pulse.services.teams.TeamCommandService;
import com.force.pulse.validators.teamsValidators.TeamRegisterationValidator;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandService {

    private final TeamCommandService teamService;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TeamRegisterationValidator teamRegisterationValidator;
    private final TournamentCategoryRepo tournamentCategoryRepo;

    @Transactional
    public ResponseEntity<Void> registerTeamToCategory(
            TeamRegisterationRequest teamRegisterationRequest,
            MultipartFile teamBanner) {

        TournamentCategory category = tournamentCategoryRepo
                .findById(teamRegisterationRequest.getTournamentCategoryId())
                .orElseThrow(() -> new TournamentCategoryNotFoundException(
                        "No Such Category in this tournament "));

        teamRegisterationValidator.validateTeamRegisterationForTournamentCategory(category,
                teamRegisterationRequest);

        Teams teams = teamService.getTeamForTournamentCategory(teamRegisterationRequest, teamBanner);
        TournamentTeams tournamentTeam = new TournamentTeams();

        tournamentTeam.setTournament(category.getTournament());
        tournamentTeam.setTournamentCategory(category);
        tournamentTeam.setTeam(teams);

        tournamentTeamRepo.save(tournamentTeam);
        return ResponseEntity.ok().build();
    }
}
