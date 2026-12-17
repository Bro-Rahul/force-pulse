package com.force.pulse.dto.tournaments.general;

import java.time.LocalDateTime;

import com.force.pulse.constants.tournament.TournamentStatus;

public record TournamentDetailsResponse(String name, String description, String slug, String banner,
                TournamentStatus tournamentStatus, LocalDateTime startDate, LocalDateTime endDate, String city,
                String venue) {
}
