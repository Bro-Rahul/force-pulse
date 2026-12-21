package com.force.pulse.teams.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TeamAlreadyExistsException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.CONFLICT;
    private static final String CODE = "TEAM_NAME_TAKEN";

    public TeamAlreadyExistsException() {
        this("Team Name already taken Select different name ");
    }

    public TeamAlreadyExistsException(String message) {
        super(message, STATUS, CODE);
    }
}
