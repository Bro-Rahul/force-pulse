package com.force.pulse.validators.tounamentMatcheValidator;

import org.springframework.stereotype.Component;

import com.force.pulse.constants.tournament.AvailableSports;
import com.force.pulse.dto.tournamentMatches.SportSpecificDetails;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TournamentMatchValidator {

    private final FootBallValidator footBallValidator;
    private final CricketValidator cricketValidator;

    public void validateSportMatch(AvailableSports sport, SportSpecificDetails details) {
        switch (sport) {
            case FOOTBALL:
                footBallValidator.validate(details);
                break;
            case CRICKET:
                cricketValidator.validate(details);
            default:
                throw new IllegalArgumentException("Validator is not added for this sports ");
        }
    }
}
