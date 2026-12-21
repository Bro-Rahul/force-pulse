package com.force.pulse.tournamentCategory.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TournamentCategoryFullException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.CONFLICT;
    private static final String CODE = "CATEGORY_FULL";

    public TournamentCategoryFullException() {
        this("This tournament Category is Full can't accept new teams registeration");
    }

    public TournamentCategoryFullException(String message) {
        super(message, STATUS, CODE);
    }
}
