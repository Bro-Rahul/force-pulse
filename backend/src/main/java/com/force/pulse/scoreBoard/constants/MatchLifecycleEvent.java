package com.force.pulse.scoreBoard.constants;

/**
 * Events every sport has, e.g. MATCH.SEGMENT_STARTED. A segment is a half in football. Starting and completing the match
 * itself is done with its status.
 */
public enum MatchLifecycleEvent {
    SEGMENT_STARTED,
    SEGMENT_ENDED;

    public static final String NAMESPACE = "MATCH";

    public String eventType() {
        return NAMESPACE + "." + name();
    }
}
