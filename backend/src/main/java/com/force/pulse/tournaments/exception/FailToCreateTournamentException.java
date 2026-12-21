package com.force.pulse.tournaments.exception;

public class FailToCreateTournamentException extends RuntimeException {

    public FailToCreateTournamentException(String message) {
        super(message);
    }

    public FailToCreateTournamentException() {
        super("Fail to create the tournament at this moment!");
    }
}
