package com.force.pulse.tournamentTeam.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.common.storage.FileStorageService;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.validator.TournamentTeamValidator;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamCommandService {

    @Value("${media.team-banner}")
    private String teamBannerPath;

    private final TournamentTeamValidator tournamentTeamValidator;
    private final TeamsRepo teamsRepo;
    private final FileStorageService fileStorageService;
    private final TournamentCategoryRepo tournamentCategoryRepo;

    @Transactional
    public ResponseEntity<Void> registerTeamForTournamentCategory(Long tournamentCategoryId,
            TournamentTeamRegisterationRequest registerationRequest, MultipartFile teamBanner) {
        TournamentCategory category = tournamentCategoryRepo.findById(tournamentCategoryId)
                .orElseThrow(() -> new TournamentCategoryNotFoundException("No Such Tournament Category exits "));
        tournamentTeamValidator.validateTeamRegisterationForTournamentCategory(category, registerationRequest);

        Teams team = null;
        if (registerationRequest.getTeamId() != null) {
            team = teamsRepo.findById(registerationRequest.getTeamId())
                    .orElseThrow(() -> new TeamsNotFoundException("No Such team exits"));
        }

        if (team == null) {
            team = new Teams();
            team.setName(registerationRequest.getTeamName());
            team.setAddress("");
            team.setTeamBio("");
            try {
                String bannerPath = fileStorageService.store(teamBanner, teamBannerPath);
                team.setBanner(bannerPath);
            } catch (Exception e) {
                throw new RuntimeException("Can't store the team banner now !");
            }

            team = teamsRepo.save(team);
        }

        TournamentTeams tournamentTeam = new TournamentTeams();
        tournamentTeam.setTeam(team);
        tournamentTeam.setTournament(category.getTournament());
        tournamentTeam.setTournamentCategory(category);

        return ResponseEntity.ok().build();
    }

}
