package com.force.pulse.tournaments.model;

public enum TournamentStatus {
    /** New tournaments start here. The public sees them as upcoming. */
    DRAFT,
    LIVE,
    /** Finished for good: its teams can no longer be changed. */
    COMPLETED,
    DELETED,
}
