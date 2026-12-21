package com.force.pulse.services.teamAndPlayer;

import java.util.ArrayList;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.dto.teams.TeamDetailsResponse;
import com.force.pulse.dto.teams.TeamResponse;
import com.force.pulse.exceptions.teams.exceptions.TeamsNotFoundException;
import com.force.pulse.mappers.TeamMapper;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.teams.TeamsAndPlayers;
import com.force.pulse.models.users.Users;
import com.force.pulse.repo.TeamsAndPlayersRepo;
import com.force.pulse.repo.TeamsRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamPlayerQueryService {

    private final TeamsRepo teamsRepo;
    private final TeamMapper teamMapper;

    private final TeamsAndPlayersRepo teamsAndPlayersRepo;

    @Transactional(readOnly = true)
    public ResponseEntity<List<TeamDetailsResponse>> listPlayerTeam(Long userId) {

        return ResponseEntity.ok(new ArrayList<>(teamsRepo.listTeamsForPlayer(userId)));
    }

    @Transactional(readOnly = true)
    public ResponseEntity<TeamResponse> getTeamDetail(String teamSlug) {
        Teams team = teamsRepo.findBySlug(teamSlug)
                .orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));

        // findByTeam_Id fetches each player with the row, so no extra query per player.
        List<Users> players = teamsAndPlayersRepo.findByTeam_Id(team.getId())
                .stream()
                .map(TeamsAndPlayers::getPlayer)
                .toList();

        return ResponseEntity.ok(teamMapper.toTeamResponse(team, players));
    }
}
