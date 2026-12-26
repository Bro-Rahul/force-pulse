package com.force.pulse.teams.service;

import org.springframework.stereotype.Component;

import com.force.pulse.teams.mapper.TeamMapper;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;
import com.force.pulse.users.model.Users;

import lombok.RequiredArgsConstructor;

/** The last step of joining a team, whether with the team code or a personal invite. Call it inside a transaction. */
@Component
@RequiredArgsConstructor
class TeamMemberAdder {

    private final TeamMembersRepo teamMembersRepo;
    private final TeamMapper teamMapper;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final TournamentTeamMemberRepo tournamentTeamMemberRepo;

    /**
     * Adds the user to the team. If the admin had already added them by name (invitedPlayer, or null), they
     * take over that place and its role. Does nothing if they're already in the team.
     */
    void add(Teams team, Users user, InvitedPlayer invitedPlayer) {
        // Joining again is harmless, and must not use up someone else's personal invite.
        if (teamMembersRepo.findByTeam_IdAndPlayer_Id(team.getId(), user.getId()).isPresent())
            return;

        teamMembersRepo.save(teamMapper.toMember(team, user, invitedPlayer == null ? null : invitedPlayer.getRole()));
        if (invitedPlayer != null) {
            moveTournamentPlaces(invitedPlayer, user);
            invitedPlayerRepo.delete(invitedPlayer);
        }
    }

    /** Their places in tournament teams now belong to their account. */
    private void moveTournamentPlaces(InvitedPlayer invitedPlayer, Users user) {
        for (TournamentTeamMember place : tournamentTeamMemberRepo.findByInvitedPlayer_Id(invitedPlayer.getId())) {
            place.setInvitedPlayer(null);
            // Someone already entered with their account keeps that place; this one stays under the name only.
            if (!tournamentTeamMemberRepo.existsByTournament_IdAndPlayer_Id(place.getTournament().getId(),
                    user.getId()))
                place.setPlayer(user);
        }
        tournamentTeamMemberRepo.flush();
    }
}
