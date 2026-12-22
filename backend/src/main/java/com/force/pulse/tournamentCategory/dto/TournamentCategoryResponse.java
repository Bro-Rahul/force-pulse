package com.force.pulse.tournamentCategory.dto;

import com.force.pulse.tournamentCategory.model.AgeFormat;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentCategory.model.GenderFormat;
import com.force.pulse.tournamentCategory.model.SportFormates;

public record TournamentCategoryResponse(
        Long id,
        String slug,
        AvailableSports selectedSports,
        SportFormates format,
        String divisionName,
        AgeFormat ageFormat,
        GenderFormat genderFormat,
        Integer totalTeams,
        Integer playersPerTeam,
        Integer substitutesAllow,
        String tournamentSlug,
        Object additionalDetails) {
}