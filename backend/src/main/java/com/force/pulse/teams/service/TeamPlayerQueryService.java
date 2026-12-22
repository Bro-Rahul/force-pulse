package com.force.pulse.teams.service;

import java.util.ArrayList;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.teams.dto.TeamDetailsResponse;
import com.force.pulse.teams.dto.TeamResponse;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.mapper.TeamMapper;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamPlayerQueryService {

    private final TeamsRepo teamsRepo;
    private final TeamMapper teamMapper;

    private final TeamMembersRepo teamMembersRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final TeamPermissions teamPermissions;

    @Transactional(readOnly = true)
    public ResponseEntity<List<TeamDetailsResponse>> listPlayerTeam(Long userId) {

        return ResponseEntity.ok(new ArrayList<>(teamsRepo.listTeamsForPlayer(userId)));
    }

    @Transactional(readOnly = true)
    public ResponseEntity<TeamResponse> getTeamDetail(String teamSlug) {
        Teams team = teamsRepo.findBySlug(teamSlug)
                .orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));

        TeamResponse response = teamMapper.toTeamResponse(team, teamMembersRepo.findByTeam_Id(team.getId()));
        boolean isOwner = teamPermissions.hasPermission(team);
        if (isOwner)
            response.setInviteToken(team.getInviteToken());
        response.setInvitedPlayers(invitedPlayerRepo.findByTeam_IdOrderById(team.getId()).stream()
                .map(player -> isOwner ? teamMapper.toInvitedPlayerDetail(player)
                        : teamMapper.toPublicInvitedPlayerDetail(player))
                .toList());

        return ResponseEntity.ok(response);
    }
}
