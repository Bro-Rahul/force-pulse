package com.force.pulse.matches.dto;

import java.time.LocalDateTime;

import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchSlot;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.scoreBoard.model.Scoreboard;

/**
 * A knockout match's team is null until it is decided. result is null until the match is completed. winnerId is the
 * winning team's id, or null for a draw. The winner goes on to nextMatchId, as team A or B.
 * score is null for a match that wasn't scored live.
 */
public record MatchResponse(Long id, Long fixtureId, String fixtureName, String tournamentName, String tournamentSlug,
        Team teamA, Team teamB, LocalDateTime startTime, String venue, MatchStatus status, MatchResult result,
        Long winnerId, FixtureStage stage, Integer bracketPosition, Long nextMatchId, MatchSlot nextMatchSlot,
        Scoreboard score) {

    /** id is the tournament team's. */
    public record Team(Long id, String name, String banner) {
    }
}
