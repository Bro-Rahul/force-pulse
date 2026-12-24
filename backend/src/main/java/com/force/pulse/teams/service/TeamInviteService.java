package com.force.pulse.teams.service;

import static com.force.pulse.common.validation.PhoneNumbers.lastTenDigits;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.teams.dto.InvitePlayerRequest;
import com.force.pulse.teams.dto.InvitedPlayerResponse;
import com.force.pulse.teams.dto.TeamInviteResponse;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.exception.TeamInviteNotFoundException;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

/**
 * Adding players by name and number, and joining a team. People join with
 * either the team's code (anyone can use it) or one invited player's token
 * (works once).
 */
@Service
@RequiredArgsConstructor
public class TeamInviteService {

    private final TeamsRepo teamsRepo;
    private final TeamMembersRepo teamMembersRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final UsersRepo usersRepo;
    private final TeamPermissions teamPermissions;
    private final TeamRoleFinder roleFinder;
    private final TournamentTeamMemberRepo tournamentTeamMemberRepo;

    private record Invite(Teams team, InvitedPlayer player) {
    }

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

        InvitedPlayer player = new InvitedPlayer();
        player.setTeam(team);
        player.setName(request.name().trim());
        player.setPhoneNumber(phone);
        player.setRole(roleFinder.find(request.roleId(), team.getSport()));
        invitedPlayerRepo.save(player);
        return ResponseEntity.status(201).body(new InvitedPlayerResponse(player.getInviteToken()));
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

    /** Gives the team a new code, so the old one stops working. */
    @Transactional
    public ResponseEntity<Void> resetTeamCode(Long teamId) {
        ownedTeam(teamId).setTeamCode(TeamCodes.random());
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<TeamInviteResponse> getInvite(String token) {
        Invite invite = findInvite(token);
        Teams team = invite.team();
        InvitedPlayer player = invite.player();
        return ResponseEntity.ok(new TeamInviteResponse(
                team.getName(), team.getSlug(), team.getBanner(), team.getSport(),
                team.getTeamAdmin() == null ? null : team.getTeamAdmin().getUsername(),
                player == null ? null : player.getName(),
                player == null || player.getRole() == null ? null : player.getRole().getName()));
    }

    @Transactional
    public ResponseEntity<TeamSlugResponse> join(String token, Long userId) {
        Invite invite = findInvite(token);
        Teams team = invite.team();
        Users user = usersRepo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        // With the team's code, the number tells us which invited player this is.
        InvitedPlayer player = invite.player();
        String phone = lastTenDigits(user.getPhoneNumber());
        if (player == null && phone != null)
            player = invitedPlayerRepo.findByTeam_IdAndPhoneNumber(team.getId(), phone).orElse(null);

        // Opening a link again is harmless, and must not use up someone else's personal link.
        if (teamMembersRepo.findByTeam_IdAndPlayer_Id(team.getId(), userId).isEmpty()) {
            SportsRoles role = player == null ? null : player.getRole();
            teamMembersRepo.save(new TeamMembers(null, user, team, role));
            if (player != null) {
                moveLineUps(player, user);
                invitedPlayerRepo.delete(player);
            }
        }
        return ResponseEntity.ok(new TeamSlugResponse(team.getSlug()));
    }

    /** Their places in tournament teams now belong to their account. */
    private void moveLineUps(InvitedPlayer player, Users user) {
        for (TournamentTeamMember place : tournamentTeamMemberRepo.findByInvitedPlayer_Id(player.getId())) {
            place.setInvitedPlayer(null);
            // Someone already entered with their account keeps that place; this one stays under the name only.
            if (!tournamentTeamMemberRepo.existsByTournament_IdAndPlayer_Id(place.getTournament().getId(),
                    user.getId()))
                place.setPlayer(user);
        }
        tournamentTeamMemberRepo.flush();
    }

    private Invite findInvite(String token) {
        return invitedPlayerRepo.findByInviteToken(token)
                .map(player -> new Invite(player.getTeam(), player))
                .or(() -> teamsRepo.findByTeamCode(TeamCodes.normalise(token)).map(team -> new Invite(team, null)))
                .orElseThrow(TeamInviteNotFoundException::new);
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
