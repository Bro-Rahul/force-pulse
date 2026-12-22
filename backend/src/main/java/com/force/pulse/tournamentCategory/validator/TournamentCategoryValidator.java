package com.force.pulse.tournamentCategory.validator;

import org.springframework.stereotype.Component;

import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentCategory.dto.SportSpecificDetails;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TournamentCategoryValidator {

    private final FootBallValidator footBallValidator;
    private final CricketValidator cricketValidator;

    public void validateSportMatch(AvailableSports sport, SportSpecificDetails details) {
        switch (sport) {
            case FOOTBALL:
                footBallValidator.validate(details);
                break;
            case CRICKET:
                cricketValidator.validate(details);
                break;
            case BADMINTON:
            case PICKLEBALL:
                // No sport-specific fields yet.
                break;
            default:
                throw new IllegalArgumentException("Validator is not added for this sports ");
        }
    }
}
