package com.force.pulse.live.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.scoreBoard.dto.MatchEventResponse;

/**
 * One record of a match's live stream. match is how it stands afterwards, with
 * its score and status.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record LiveMessage(Type type, MatchResponse match, MatchEventResponse event, Long undoneSequence) {

    public enum Type {
        /** Always the first record: forget everything before it. */
        RESET,
        /**
         * A new event, or a corrected one, which replaces the one with its
         * sequenceNumber.
         * match is missing for events that were copied from the database, as RESET
         * already has it.
         */
        EVENT,
        /** An event was removed, not always the last one. */
        UNDO,
        /**
         * The match went live, finished, was abandoned or was opened again, or got
         * another team. The whole stream is made
         * again then, so viewers get a RESET instead.
         */
        STATUS
    }

    public static LiveMessage reset(MatchResponse match) {
        return new LiveMessage(Type.RESET, match, null, null);
    }

    public static LiveMessage stored(MatchEventResponse event) {
        return new LiveMessage(Type.EVENT, null, event, null);
    }

    public static LiveMessage event(MatchResponse match, MatchEventResponse event) {
        return new LiveMessage(Type.EVENT, match, event, null);
    }

    public static LiveMessage undo(MatchResponse match, Long sequenceNumber) {
        return new LiveMessage(Type.UNDO, match, null, sequenceNumber);
    }

    public static LiveMessage status(MatchResponse match) {
        return new LiveMessage(Type.STATUS, match, null, null);
    }
}
