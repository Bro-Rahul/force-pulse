package com.force.pulse.tournaments.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class FailToCreateTournamentException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.BAD_REQUEST;
    private static final String CODE = "FAIL_TO_CREATE_TOURNAMENT";

    public FailToCreateTournamentException() {
        this("Fail to create the tournament at this moment!");
    }

    public FailToCreateTournamentException(String message) {
        super(message, STATUS, CODE);
    }
}
