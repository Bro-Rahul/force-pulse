package com.force.pulse.teams.exception;

public class TeamsNotFoundException extends RuntimeException {

    public TeamsNotFoundException() {
        super("Team Not Found");
    }

    public TeamsNotFoundException(String message) {
        super(message);
    }

}
