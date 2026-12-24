package com.force.pulse.tournaments.dto.organizer;

import java.time.LocalDateTime;


public record TournamentBaseDetails(
        String name,
        String banner,
        String slug,
        String description,
        LocalDateTime startDate,
        LocalDateTime endDate,
        String city,
        String venue,
        String gameRules,
        String termsAndConditions) {
}
