package com.force.pulse.teams.service;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.teams.dto.TeamJoinPreviewResponse;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

/** Joining a team with its team code. */
@Service
@RequiredArgsConstructor
public class TeamJoinService {

    private final TeamsRepo teamsRepo;
    private final UsersRepo usersRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final TeamPermissions teamPermissions;
    private final TeamMemberAdder memberAdder;

    @Transactional
    public ResponseEntity<TeamJoinPreviewResponse> previewTeam(String teamCode) {
        Teams team = findTeam(teamCode);
        return ResponseEntity.ok(new TeamJoinPreviewResponse(team.getName(), team.getSlug(), team.getBanner(),
                team.getSport(), team.getTeamAdmin() == null ? null : team.getTeamAdmin().getUsername()));
    }

    @Transactional
    public ResponseEntity<TeamSlugResponse> joinTeam(String teamCode, Long userId) {
        Teams team = findTeam(teamCode);
        Users user = usersRepo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        memberAdder.add(team, user, findInvitedPlayer(team, user));
        return ResponseEntity.ok(new TeamSlugResponse(team.getSlug()));
    }

    /** Gives the team a new code, so the old one stops working. */
    @Transactional
    public ResponseEntity<Void> resetTeamCode(Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(TeamsNotFoundException::new);
        if (!teamPermissions.hasPermission(team))
            throw new AccessDeniedException("Only the team owner can do this");
        team.setTeamCode(TeamCodes.random());
        return ResponseEntity.noContent().build();
    }

    private Teams findTeam(String teamCode) {
        return teamsRepo.findByTeamCode(TeamCodes.normalise(teamCode))
                .orElseThrow(() -> new TeamsNotFoundException("No team has this code"));
    }

    /** The admin may have already added this user by name and phone number. Null if not. */
    private InvitedPlayer findInvitedPlayer(Teams team, Users user) {
        if (user.getPhoneNumber() == null)
            return null;
        return invitedPlayerRepo.findByTeam_IdAndPhoneNumber(team.getId(), user.getPhoneNumber()).orElse(null);
    }
}
