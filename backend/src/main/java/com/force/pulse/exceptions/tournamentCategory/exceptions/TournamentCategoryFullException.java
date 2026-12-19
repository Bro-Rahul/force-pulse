package com.force.pulse.exceptions.tournamentCategory.exceptions;

public class TournamentCategoryFullException extends RuntimeException {

    public TournamentCategoryFullException() {
        super("This tournament Category is Full can't accept new teams registeration");
    }

    public TournamentCategoryFullException(String message) {
        super(message);
    }
}
