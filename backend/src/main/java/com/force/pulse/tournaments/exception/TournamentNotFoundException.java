package com.force.pulse.tournaments.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TournamentNotFoundException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.NOT_FOUND;
    private static final String CODE = "TOURNMENT_NOT_FOUND";

    public TournamentNotFoundException() {
        this("No Such tournament exits");
    }

    public TournamentNotFoundException(String message) {
        super(message, STATUS, CODE);
    }
}
