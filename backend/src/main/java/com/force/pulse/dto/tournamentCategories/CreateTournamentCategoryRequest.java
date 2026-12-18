package com.force.pulse.dto.tournamentCategories;

import com.force.pulse.constants.tournament.AgeFormat;
import com.force.pulse.constants.tournament.AvailableSports;
import com.force.pulse.constants.tournament.GenderFormat;
import com.force.pulse.constants.tournament.SportFormates;

import jakarta.validation.Valid;
import lombok.Data;

@Data
public class CreateTournamentCategoryRequest {

    private AvailableSports selectedSports;

    private SportFormates format;

    private Integer totalTeams;

    private Integer playersPerTeam;

    private Integer substitutesAllow;

    private String points;

    private String divisionName;

    private AgeFormat ageFormat;

    private GenderFormat genderFormat;

    @Valid
    private SportSpecificDetails additionalDetails;

}
