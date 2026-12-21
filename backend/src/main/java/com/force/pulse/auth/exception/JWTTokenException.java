package com.force.pulse.auth.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.constants.ValidationErrorsCodes;
import com.force.pulse.common.exception.BusinessException;

public class JWTTokenException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.UNAUTHORIZED;
    private static final String CODE = ValidationErrorsCodes.JWT_TOKEN_ERROR;

    public JWTTokenException() {
        this("JWT Token is not valid");
    }

    public JWTTokenException(String message) {
        super(message, STATUS, CODE);
    }
}
