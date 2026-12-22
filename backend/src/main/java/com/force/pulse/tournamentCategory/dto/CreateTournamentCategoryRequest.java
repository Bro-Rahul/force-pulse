package com.force.pulse.tournamentCategory.dto;

import com.force.pulse.tournamentCategory.model.AgeFormat;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentCategory.model.GenderFormat;
import com.force.pulse.tournamentCategory.model.SportFormates;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateTournamentCategoryRequest {

    @NotNull
    private AvailableSports selectedSports;

    @NotNull
    private SportFormates format;

    @NotNull
    @Min(2)
    private Integer totalTeams;

    @NotNull
    @Min(1)
    private Integer playersPerTeam;

    @NotNull
    @Min(0)
    private Integer substitutesAllow;

    private String points;

    private String divisionName;

    @NotNull
    private AgeFormat ageFormat;

    @NotNull
    private GenderFormat genderFormat;

    @Valid
    private SportSpecificDetails additionalDetails;

}
