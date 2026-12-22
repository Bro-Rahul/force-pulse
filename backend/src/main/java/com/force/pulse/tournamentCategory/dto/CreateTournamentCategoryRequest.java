package com.force.pulse.tournamentCategory.dto;

import com.force.pulse.tournamentCategory.model.AgeFormat;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentCategory.model.GenderFormat;
import com.force.pulse.tournamentCategory.model.SportFormates;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateTournamentCategoryRequest {

    @NotNull
    @Valid
    private AvailableSports selectedSports;

    @NotNull
    @Valid
    private SportFormates format;

    @NotNull
    private Integer totalTeams;

    @NotNull
    private Integer playersPerTeam;

    @NotNull
    private Integer substitutesAllow;

    @NotNull
    private String points;

    @NotNull
    private String divisionName;

    @NotNull
    @Valid
    private AgeFormat ageFormat;

    @NotNull
    @Valid
    private GenderFormat genderFormat;

    @Valid
    @NotNull
    private SportSpecificDetails additionalDetails;

}
