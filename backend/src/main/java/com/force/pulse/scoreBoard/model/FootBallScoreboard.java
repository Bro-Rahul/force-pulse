package com.force.pulse.scoreBoard.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.scoreBoard.constants.FootBallPeriod;

/** period is the last one started, or null; inPlay is false once it has ended. */
public record FootBallScoreboard(Side teamA, Side teamB, FootBallPeriod period, boolean inPlay)
        implements Scoreboard {

    /** redCards is how many players were sent off, including for a second yellow card. */
    public record Side(int goals, int shootoutGoals, int yellowCards, int redCards) {
    }

    @JsonIgnore
    public boolean isLevel() {
        return teamA.goals() == teamB.goals();
    }

    @Override
    public MatchResult result() {
        int lead = isLevel() ? teamA.shootoutGoals() - teamB.shootoutGoals() : teamA.goals() - teamB.goals();
        return lead > 0 ? MatchResult.TEAM_A_WON : lead < 0 ? MatchResult.TEAM_B_WON : MatchResult.DRAW;
    }
}
