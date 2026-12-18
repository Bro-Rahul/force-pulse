package com.force.pulse.exceptions.tournamentMatch.exceptions;

public class TournamentMatchNotFoundException extends RuntimeException {

    public TournamentMatchNotFoundException() {
        super("Tournament Match not found");
    }

    public TournamentMatchNotFoundException(String message) {
        super(message);
    }
}
