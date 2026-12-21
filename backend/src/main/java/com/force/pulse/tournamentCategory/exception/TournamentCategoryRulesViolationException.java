package com.force.pulse.tournamentCategory.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TournamentCategoryRulesViolationException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.BAD_REQUEST;
    private static final String CODE = "CATEGORY_RULE_FORMATE_VIOLATED";

    public TournamentCategoryRulesViolationException() {
        this("Tournament Category Rule Violated By the teams registeration");
    }

    public TournamentCategoryRulesViolationException(String message) {
        super(message, STATUS, CODE);
    }
}
