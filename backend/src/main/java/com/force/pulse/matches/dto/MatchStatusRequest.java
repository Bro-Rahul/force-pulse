package com.force.pulse.matches.dto;

import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchStatus;

import jakarta.validation.constraints.NotNull;

/** result is needed for COMPLETED, and not allowed for any other status. */
public record MatchStatusRequest(@NotNull MatchStatus status, MatchResult result) {
}
