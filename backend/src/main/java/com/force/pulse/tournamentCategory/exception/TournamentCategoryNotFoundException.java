package com.force.pulse.tournamentCategory.exception;

public class TournamentCategoryNotFoundException extends RuntimeException {

    public TournamentCategoryNotFoundException() {
        super("Tournament Category not found");
    }

    public TournamentCategoryNotFoundException(String message) {
        super(message);
    }
}
