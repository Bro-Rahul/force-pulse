package com.force.pulse.tournamentTeam.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

/** Enters an existing team, with the members who will play and the role each one takes. */
public record TournamentTeamRegisterationRequest(@NotNull Long teamId,
        @NotEmpty @Valid List<@NotNull EntryPlayer> players) {

    /** Either a member's user id, or the id of a player the owner added who has no account. */
    public record EntryPlayer(Long playerId, Long invitedPlayerId, Long roleId) {
    }
}
