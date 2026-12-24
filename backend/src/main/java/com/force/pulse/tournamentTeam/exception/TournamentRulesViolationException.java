package com.force.pulse.tournamentTeam.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TournamentRulesViolationException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.BAD_REQUEST;
    private static final String CODE = "TOURNAMENT_RULES_VIOLATED";

    public TournamentRulesViolationException() {
        this("The team doesn't meet this tournament's rules");
    }

    public TournamentRulesViolationException(String message) {
        super(message, STATUS, CODE);
    }
}
