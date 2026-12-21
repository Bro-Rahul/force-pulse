package com.force.pulse.tournamentCategory.dto;

import com.force.pulse.tournamentCategory.model.AgeFormat;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentCategory.model.GenderFormat;
import com.force.pulse.tournamentCategory.model.SportFormates;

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
