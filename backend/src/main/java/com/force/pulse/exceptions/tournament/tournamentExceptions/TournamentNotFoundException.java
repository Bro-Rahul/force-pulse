package com.force.pulse.exceptions.tournament.tournamentExceptions;

public class TournamentNotFoundException extends RuntimeException {

    public TournamentNotFoundException() {
        super("No Such tournament exits");
    }

    public TournamentNotFoundException(String message) {
        super(message);
    }
}
