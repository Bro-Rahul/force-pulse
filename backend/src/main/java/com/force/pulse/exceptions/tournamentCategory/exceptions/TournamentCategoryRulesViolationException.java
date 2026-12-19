package com.force.pulse.exceptions.tournamentCategory.exceptions;

public class TournamentCategoryRulesViolationException extends RuntimeException {

    public TournamentCategoryRulesViolationException(String message) {
        super(message);
    }

    public TournamentCategoryRulesViolationException() {
        super("Tournament Category Rule Violated By the teams registeration");
    }
}
