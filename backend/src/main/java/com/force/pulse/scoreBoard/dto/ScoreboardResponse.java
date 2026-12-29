package com.force.pulse.scoreBoard.dto;

import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.scoreBoard.model.Scoreboard;

/** score is null while the match has no events. */
public record ScoreboardResponse(Long matchId, MatchStatus status, Scoreboard score, long nextSequenceNumber) {
}
