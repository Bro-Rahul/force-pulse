package com.force.pulse.auth.exception;

public class JWTTokenException extends RuntimeException {

    public JWTTokenException() {
        super("JWT Token is not valid");
    }

    public JWTTokenException(String message) {
        super(message);
    }
}
