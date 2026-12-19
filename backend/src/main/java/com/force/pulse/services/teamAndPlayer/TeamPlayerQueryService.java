package com.force.pulse.services.teamAndPlayer;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.dto.teams.TeamResponse;
import com.force.pulse.exceptions.teams.exceptions.TeamsNotFoundException;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.teams.TeamsAndPlayers;
import com.force.pulse.repo.TeamsAndPlayersRepo;
import com.force.pulse.repo.TeamsRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamPlayerQueryService {

    private final TeamsAndPlayersRepo teamsAndPlayersRepo;
    private final TeamsRepo teamsRepo;

    @Transactional(readOnly = true)
    public ResponseEntity<TeamResponse> listTeamMemberByTeamId(Long teamId) {
        Teams team = teamsRepo.findById(teamId)
                .orElseThrow(() -> new TeamsNotFoundException("Team not found"));

        List<TeamResponse.PlayerDetail> players = teamsAndPlayersRepo.findByTeam_Id(teamId).stream()
                .map(TeamsAndPlayers::getPlayer)
                .map(player -> new TeamResponse.PlayerDetail(
                        player.getUsername(),
                        player.getId(),
                        player.getAvatarUrl()))
                .toList();

        TeamResponse response = new TeamResponse();
        response.setTeamName(team.getName());
        response.setTeamBanner(team.getBanner());
        response.setTeamPlayers(players);
        return ResponseEntity.ok(response);
    }

}
