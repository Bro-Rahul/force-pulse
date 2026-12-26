package com.force.pulse.teams.service;

import static com.force.pulse.common.validation.PhoneNumbers.lastTenDigits;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.teams.dto.InvitePlayerRequest;
import com.force.pulse.teams.dto.InvitedPlayerResponse;
import com.force.pulse.teams.dto.TeamInviteResponse;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.exception.TeamInviteNotFoundException;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.mapper.TeamMapper;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

/** Players the admin adds by name and phone number, before they have an account. Each gets a personal link that works once. */
@Service
@RequiredArgsConstructor
public class TeamInviteService {

    private final TeamsRepo teamsRepo;
    private final TeamMapper teamMapper;
    private final TeamMembersRepo teamMembersRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final UsersRepo usersRepo;
    private final TeamPermissions teamPermissions;
    private final TeamRoleFinder roleFinder;
    private final TeamMemberAdder memberAdder;

    @Transactional
    public ResponseEntity<InvitedPlayerResponse> invitePlayer(Long teamId, InvitePlayerRequest request) {
        Teams team = ownedTeam(teamId);
        String phone = lastTenDigits(request.phoneNumber());
        if (invitedPlayerRepo.findByTeam_IdAndPhoneNumber(teamId, phone).isPresent())
            throw new IllegalArgumentException("You've already added this number");
        boolean alreadyMember = teamMembersRepo.findByTeam_Id(teamId).stream()
                .anyMatch(member -> phone.equals(lastTenDigits(member.getPlayer().getPhoneNumber())));
        if (alreadyMember)
            throw new IllegalArgumentException("A player with this number is already in the team");

        InvitedPlayer player = invitedPlayerRepo.save(teamMapper.toInvitedPlayer(request, team, phone,
                roleFinder.find(request.roleId(), team.getSport())));
        return ResponseEntity.status(201).body(teamMapper.toInvitedPlayerResponse(player));
    }

    @Transactional
    public ResponseEntity<Void> setInvitedPlayerRole(Long teamId, Long invitedPlayerId, Long roleId) {
        Teams team = ownedTeam(teamId);
        invitedPlayer(teamId, invitedPlayerId).setRole(roleFinder.find(roleId, team.getSport()));
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> removeInvitedPlayer(Long teamId, Long invitedPlayerId) {
        ownedTeam(teamId);
        InvitedPlayer player = invitedPlayer(teamId, invitedPlayerId);
        // Tournament teams have their own copy, so they keep the player.
        invitedPlayerRepo.delete(player);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<TeamInviteResponse> getInvite(String token) {
        return ResponseEntity.ok(teamMapper.toInviteResponse(findInvite(token)));
    }

    @Transactional
    public ResponseEntity<TeamSlugResponse> acceptInvite(String token, Long userId) {
        InvitedPlayer player = findInvite(token);
        Teams team = player.getTeam();
        Users user = usersRepo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
        memberAdder.add(team, user, player);
        return ResponseEntity.ok(teamMapper.toSlugResponse(team));
    }

    private InvitedPlayer findInvite(String token) {
        return invitedPlayerRepo.findByInviteToken(token).orElseThrow(TeamInviteNotFoundException::new);
    }

    private InvitedPlayer invitedPlayer(Long teamId, Long invitedPlayerId) {
        return invitedPlayerRepo.findByIdAndTeam_Id(invitedPlayerId, teamId)
                .orElseThrow(() -> new UserNotFoundException("This player isn't on the invited list any more"));
    }

    private Teams ownedTeam(Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(TeamsNotFoundException::new);
        if (!teamPermissions.hasPermission(team))
            throw new AccessDeniedException("Only the team owner can do this");
        return team;
    }
}
