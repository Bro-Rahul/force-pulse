package com.force.pulse.tournamentTeam.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.users.model.UserGender;

/**
 * What was registered, as saved in Tournaments.tournamentsData under
 * registrations.{tournamentTeamId}. It holds personal details, so don't return it from a public endpoint.
 */
public record RegisteredTeamData(Long tournamentTeamId, Long teamId, String teamName, Long categoryId,
        String categorySlug, String divisionName, AvailableSports sport, Long registeredBy,
        LocalDateTime registeredAt, List<Player> players) {

    /** A player without an account has an invitedPlayerId and no playerId. */
    public record Player(Long playerId, Long invitedPlayerId, String username, String email, String phoneNumber,
            UserGender gender, LocalDate dateOfBirth, String roleName, Object additionalDetails) {
    }
}
