package com.force.pulse.tournaments.validator;

import com.force.pulse.tournaments.dto.sport.SportSpecificDetails;

public interface SportValidator {
    void validate(SportSpecificDetails specificDetails);
}
