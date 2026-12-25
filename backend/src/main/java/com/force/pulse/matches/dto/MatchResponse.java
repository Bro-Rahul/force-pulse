package com.force.pulse.matches.dto;

import java.time.LocalDateTime;

import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchStatus;

/** result is null until the match is completed. winnerId is the winning team's id, or null for a draw. */
public record MatchResponse(Long id, Long fixtureId, String fixtureName, String tournamentName, String tournamentSlug,
        Team teamA, Team teamB, LocalDateTime startTime, String venue, MatchStatus status, MatchResult result,
        Long winnerId) {

    /** id is the tournament team's. */
    public record Team(Long id, String name, String banner) {
    }
}
