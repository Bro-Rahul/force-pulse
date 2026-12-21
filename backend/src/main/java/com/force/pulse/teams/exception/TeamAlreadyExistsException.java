package com.force.pulse.teams.exception;

public class TeamAlreadyExistsException extends RuntimeException {

    public TeamAlreadyExistsException() {
        super("Team Name already taken Select different name ");
    }

    public TeamAlreadyExistsException(String message) {
        super(message);
    }
}
