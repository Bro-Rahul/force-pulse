package com.force.pulse.exceptions.auth.authExceptions;

public class JWTTokenException extends RuntimeException {

    public JWTTokenException() {
        super("JWT Token is not valid");
    }

    public JWTTokenException(String message) {
        super(message);
    }
}
