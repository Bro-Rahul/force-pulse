package com.force.pulse.teams.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TeamsNotFoundException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.NOT_FOUND;
    private static final String CODE = "TEAM_NOT_FOUND";

    public TeamsNotFoundException() {
        this("Team Not Found");
    }

    public TeamsNotFoundException(String message) {
        super(message, STATUS, CODE);
    }
}
