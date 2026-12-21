package com.force.pulse.users.exception;

public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException() {
        super("No Such user found consider registering again!");
    }

    public UserNotFoundException(String message) {
        super(message);
    }
}