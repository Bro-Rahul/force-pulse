package com.force.pulse.exceptions.tournamentCategory.exceptions;

public class TournamentCategoryNotFoundException extends RuntimeException {

    public TournamentCategoryNotFoundException() {
        super("Tournament Category not found");
    }

    public TournamentCategoryNotFoundException(String message) {
        super(message);
    }
}
