package com.force.pulse.tournamentCategory.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TournamentCategoryNotFoundException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.NOT_FOUND;
    private static final String CODE = "CATEGORY_NOT_FOUND";

    public TournamentCategoryNotFoundException() {
        this("Tournament Category not found");
    }

    public TournamentCategoryNotFoundException(String message) {
        super(message, STATUS, CODE);
    }
}
