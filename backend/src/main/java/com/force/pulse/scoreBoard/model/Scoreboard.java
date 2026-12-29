package com.force.pulse.scoreBoard.model;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.force.pulse.matches.model.MatchResult;

/** A match's score, saved with it as JSON. Each sport has its own; "sport" in the JSON says which. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "sport")
@JsonSubTypes(@JsonSubTypes.Type(value = FootBallScoreboard.class, name = "FOOTBALL"))
public interface Scoreboard {

    /** Who wins if the match ends now. */
    MatchResult result();
}
