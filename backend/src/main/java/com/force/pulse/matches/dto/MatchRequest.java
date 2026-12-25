package com.force.pulse.matches.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The teams are tournament team ids. startTime can be null until it is decided; without a venue, it's the tournament's. */
public record MatchRequest(@NotNull Long teamAId, @NotNull Long teamBId, LocalDateTime startTime,
        @Size(max = 255) String venue) {
}
