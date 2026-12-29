package com.force.pulse.matches.dto;

import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchStatus;

import jakarta.validation.constraints.NotNull;

/**
 * result is only allowed for COMPLETED. Without it, the result comes from the match's score. Send it for a match that
 * wasn't scored live, or to decide one differently from its score, e.g. when a team walks off.
 */
public record MatchStatusRequest(@NotNull MatchStatus status, MatchResult result) {
}
