package com.force.pulse.services.tournamentCategory.general;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.teams.tournamentRegisteration.TeamRegisterationRequest;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.models.tournaments.TournamentCategoryAndTeams;
import com.force.pulse.repo.TournamentCategoryAndTeamRepo;
import com.force.pulse.repo.TournamentCategoryRepo;
import com.force.pulse.services.teams.TeamCommandService;
import com.force.pulse.validators.teamsValidators.TeamRegisterationValidator;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentCategoryCommandService {

    private final TeamCommandService teamService;
    private final TournamentCategoryAndTeamRepo tournamentCategoryAndTeamRepo;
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
        TournamentCategoryAndTeams tournamentTeam = new TournamentCategoryAndTeams();

        tournamentTeam.setSportsCategory(category);
        tournamentTeam.setTeam(teams);

        tournamentCategoryAndTeamRepo.save(tournamentTeam);
        return ResponseEntity.ok().build();
    }
}
