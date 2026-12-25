package com.force.pulse.matches.model;

public enum MatchStatus {
    SCHEDULED,
    LIVE,
    COMPLETED,
    CANCELLED;

    /** Going back is allowed, so a match started or finished by mistake can be corrected. */
    public boolean canBecome(MatchStatus next) {
        return switch (this) {
            case SCHEDULED -> next == LIVE || next == CANCELLED;
            case LIVE -> next == COMPLETED || next == SCHEDULED || next == CANCELLED;
            case COMPLETED -> next == LIVE;
            case CANCELLED -> next == SCHEDULED;
        };
    }
}
