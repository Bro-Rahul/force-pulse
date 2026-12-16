package com.force.pulse.exceptions.tournament.tournamentExceptions;

public class FailToCreateTournamentException extends RuntimeException {

    public FailToCreateTournamentException(String message) {
        super(message);
    }

    public FailToCreateTournamentException() {
        super("Fail to create the tournament at this moment!");
    }
}
