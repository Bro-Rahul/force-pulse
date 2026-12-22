package com.force.pulse.tournamentTeam.service;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.teams.service.TeamCommandService;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.validator.TournamentTeamValidator;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamCommandService {

    private final TournamentTeamValidator tournamentTeamValidator;
    private final TeamsRepo teamsRepo;
    private final TournamentTeamManagerService tournamentTeamManagerService;
    private final TeamCommandService teamCommandService;
    private final TournamentCategoryRepo tournamentCategoryRepo;

    @Transactional
    public ResponseEntity<Void> registerTeamForTournamentCategory(String slug, String categorySlug,
            TournamentTeamRegisterationRequest registerationRequest, MultipartFile teamBanner) {
        TournamentCategory category = tournamentCategoryRepo.findByTournament_SlugAndSlug(slug, categorySlug)
                .orElseThrow(() -> new TournamentCategoryNotFoundException("No Such Tournament Category exits "));
        tournamentTeamValidator.validateTeamRegisterationForTournamentCategory(category, registerationRequest);

        Teams team = null;
        if (registerationRequest.getTeamId() != null) {
            team = teamsRepo.findById(registerationRequest.getTeamId())
                    .orElseThrow(() -> new TeamsNotFoundException("No Such team exits"));
        }

        if (team == null) {
            CreateNewTeamRequest teamRequest = new CreateNewTeamRequest();
            teamRequest.setName(registerationRequest.getTeamName());

            team = teamCommandService.createNewTeam(teamRequest, teamBanner);

        }

        TournamentTeams tournamentTeam = new TournamentTeams();
        tournamentTeam.setTeam(team);
        tournamentTeam.setTournament(category.getTournament());
        tournamentTeam.setTournamentCategory(category);

        tournamentTeamManagerService.addTeamMembers(tournamentTeam, registerationRequest);

        return ResponseEntity.ok().build();
    }

}
