package com.force.pulse.tournamentTeam.dto;

import java.util.List;

import com.force.pulse.common.model.AvailableSports;

/**
 * A team's copy in one tournament. teamId and the admin are null for a team made only for
 * this tournament, or whose team was deleted since. joinCode is only sent to those who can
 * manage the team. Nothing in a readOnly one
 * can be changed, because the tournament has finished. The group is null when the tournament has none.
 */
public record TournamentEntryResponse(Long id, Long tournamentId, String tournamentName, String tournamentSlug,
        AvailableSports sport, Long teamId, String teamSlug, Long adminId, String adminName, String teamName, String teamBanner, String teamBio, String address,
        boolean readOnly, String joinCode, Long groupId, String groupName,
        List<Player> players) {

    /** memberId is their place in this team. A player without an account has no id or avatar. */
    public record Player(Long memberId, Long id, Long invitedPlayerId, String username, String avatar, Long roleId,
            String roleName) {
    }
}
