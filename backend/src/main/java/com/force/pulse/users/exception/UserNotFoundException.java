package com.force.pulse.users.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class UserNotFoundException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.NOT_FOUND;
    private static final String CODE = "USER_NOT_FOUND";

    public UserNotFoundException() {
        this("No Such user found consider registering again!");
    }

    public UserNotFoundException(String message) {
        super(message, STATUS, CODE);
    }
}
