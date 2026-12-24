package com.force.pulse.tournamentTeam.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The whole new line-up. Anyone left out is removed from it. */
public record UpdateLineUpRequest(@NotNull @Valid List<@NotNull EntryPlayer> players) {

    /**
     * Exactly one of: a team member's user id, the id of a player the owner added who has no account, the
     * memberId of someone already in the line-up, or the name (with a phone number) of someone new who is
     * only added to this tournament team.
     */
    public record EntryPlayer(Long playerId, Long invitedPlayerId, Long memberId, @Size(max = 100) String name,
            @Pattern(regexp = "^(?:\\+91[\\s-]?)?[6-9]\\d{9}$", message = "Enter a valid Indian mobile number") String phoneNumber,
            Long roleId) {
    }
}
