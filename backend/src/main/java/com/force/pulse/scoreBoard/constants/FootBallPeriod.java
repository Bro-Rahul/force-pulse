package com.force.pulse.scoreBoard.constants;

/** In playing order. */
public enum FootBallPeriod {
    FIRST_HALF,
    SECOND_HALF,
    EXTRA_TIME_FIRST_HALF,
    EXTRA_TIME_SECOND_HALF,
    PENALTY_SHOOTOUT;

    /** Only for a knockout match that is level. */
    public boolean isAfterNormalTime() {
        return compareTo(SECOND_HALF) > 0;
    }
}
