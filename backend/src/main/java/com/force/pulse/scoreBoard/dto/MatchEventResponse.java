package com.force.pulse.scoreBoard.dto;

import java.time.Instant;
import java.util.Map;

import com.force.pulse.scoreBoard.model.MatchEvent;

public record MatchEventResponse(Long id, Long sequenceNumber, String eventType, Long teamId, Long actorId,
        Long relatedActorId, Instant occurredAt, Map<String, Object> meta) {

    public static MatchEventResponse of(MatchEvent event) {
        return new MatchEventResponse(event.getId(), event.getSequenceNumber(), event.getEventType(),
                event.getTeamId(), event.getActorId(), event.getRelatedActorId(), event.getOccurredAt(),
                event.getMeta());
    }
}
