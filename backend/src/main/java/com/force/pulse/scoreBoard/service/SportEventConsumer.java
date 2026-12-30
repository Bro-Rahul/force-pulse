package com.force.pulse.scoreBoard.service;

import java.util.List;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.live.model.MatchEvent;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.scoreBoard.model.Scoreboard;

/**
 * One sport's rules. To score another sport, add a component that implements
 * this, and its scoreboard to
 * {@link Scoreboard}.
 */
public interface SportEventConsumer {

    AvailableSports sport();

    /**
     * Refuses an event that isn't complete or can't happen after the earlier ones.
     */
    void validate(TournamentMatch match, List<MatchEvent> earlier, MatchEvent event);

    /** The score after all these events, which are in order. */
    Scoreboard calculate(TournamentMatch match, List<MatchEvent> events);
}
