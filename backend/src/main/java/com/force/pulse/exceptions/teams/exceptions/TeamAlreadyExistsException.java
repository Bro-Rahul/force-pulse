package com.force.pulse.exceptions.teams.exceptions;

public class TeamAlreadyExistsException extends RuntimeException {

    public TeamAlreadyExistsException() {
        super("Team Name already taken Select different name ");
    }

    public TeamAlreadyExistsException(String message) {
        super(message);
    }
}
