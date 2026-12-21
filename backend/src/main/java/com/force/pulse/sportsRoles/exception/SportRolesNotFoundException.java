package com.force.pulse.sportsRoles.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class SportRolesNotFoundException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.NOT_FOUND;
    private static final String CODE = "SPORT_OR_ROLE_NOT_FOUND";

    public SportRolesNotFoundException() {
        this("Selected Roles for the sport is not listed pls select from available options");
    }

    public SportRolesNotFoundException(String message) {
        super(message, STATUS, CODE);
    }
}
