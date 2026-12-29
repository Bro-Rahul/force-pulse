package com.force.pulse.scoreBoard.constants;

import com.force.pulse.common.model.AvailableSports;

/** Sent with the sport in front, e.g. FOOTBALL.GOAL. */
public enum FootBallEvent {
    GOAL,
    YELLOW_CARD,
    RED_CARD,
    SUBSTITUTION,
    SHOOTOUT_KICK;

    public String eventType() {
        return AvailableSports.FOOTBALL + "." + name();
    }
}
