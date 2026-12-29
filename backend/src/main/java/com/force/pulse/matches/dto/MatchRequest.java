package com.force.pulse.matches.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Size;

/**
 * The teams are tournament team ids; in a knockout they can be null until they are decided. startTime can be null until
 * it is decided; without a venue, it's the tournament's.
 */
public record MatchRequest(Long teamAId, Long teamBId, LocalDateTime startTime,
        @Size(max = 255) String venue) {
}
