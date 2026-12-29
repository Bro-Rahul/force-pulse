package com.force.pulse.matches.dto;

import java.time.LocalDateTime;

/** Null when the time is to be decided again. */
public record MatchTimeRequest(LocalDateTime startTime) {
}
