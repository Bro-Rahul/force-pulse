package com.force.pulse.tournamentTeam.dto;

import java.util.List;

import com.force.pulse.tournamentCategory.model.AvailableSports;

/** One team's entry in one tournament category. */
public record TournamentEntryResponse(Long id, Long tournamentId, String tournamentName, Long categoryId,
        AvailableSports sport, String divisionName, String teamName, String teamBanner, List<Player> players) {

    /** A player without an account has an invitedPlayerId and no id. */
    public record Player(Long id, Long invitedPlayerId, String username, String roleName) {
    }
}
