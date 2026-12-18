package com.force.pulse.dto.tournamentCategories;

import com.force.pulse.constants.tournament.AgeFormat;
import com.force.pulse.constants.tournament.AvailableSports;
import com.force.pulse.constants.tournament.GenderFormat;
import com.force.pulse.constants.tournament.SportFormates;

public record TournamentCategoryResponse(
        Long id,
        AvailableSports selectedSports,
        SportFormates format,
        String divisionName,
        AgeFormat ageFormat,
        GenderFormat genderFormat,
        Integer totalTeams,
        Integer playersPerTeam,
        Integer substitutesAllow,
        Long tournamentId,
        Object additionalDetails) {
}