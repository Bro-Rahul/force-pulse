package com.force.pulse.dto.tournaments;

import java.time.LocalDateTime;

public record TournamentBaseDetails(
        String name,
        String slug,
        String description,
        LocalDateTime startDate,
        LocalDateTime endDate,
        String city,
        String venue,
        String gameRules,
        String termsAndConditions) {
}
