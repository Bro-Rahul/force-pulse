package com.force.pulse.scoreBoard.dto;

import java.time.Instant;
import java.util.Map;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * The same for every sport. The sport comes from the match. teamId is the tournament team's id, and the actors are
 * memberIds from its line-up. sequenceNumber is the last event's plus one, so sending an event twice can't count twice.
 */
public record MatchEventRequest(@NotBlank @Size(max = 60) String eventType, Long teamId, Long actorId,
        Long relatedActorId, @NotNull @Positive Long sequenceNumber, Instant occurredAt,
        @NotNull Map<String, Object> meta) {
}
