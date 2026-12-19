package com.force.pulse.exceptions.teams.exceptions;

public class TeamsNotFoundException extends RuntimeException {

    public TeamsNotFoundException() {
        super("Team Not Found");
    }

    public TeamsNotFoundException(String message) {
        super(message);
    }

}
