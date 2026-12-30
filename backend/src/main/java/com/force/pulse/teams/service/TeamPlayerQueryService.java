package com.force.pulse.teams.service;

import java.util.ArrayList;
import java.util.List;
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
    public List<TeamDetailsResponse> listPlayerTeam(Long userId) {

        return new ArrayList<>(teamsRepo.listTeamsForPlayer(userId));
    }

    @Transactional(readOnly = true)
    public TeamResponse getTeamDetail(String teamSlug) {
        Teams team = teamsRepo.findBySlug(teamSlug)
                .orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));

        return teamMapper.toTeamResponse(team, teamMembersRepo.findByTeam_Id(team.getId()),
                invitedPlayerRepo.findByTeam_IdOrderById(team.getId()), teamPermissions.hasPermission(team));
    }
}
