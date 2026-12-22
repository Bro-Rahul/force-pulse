package com.force.pulse.tournamentCategory.dto;

import com.force.pulse.tournamentCategory.model.AgeFormat;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentCategory.model.GenderFormat;
import com.force.pulse.tournamentCategory.model.SportFormates;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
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

    /** Unique within the tournament. The category's web address is made from it. */
    @NotBlank
    private String divisionName;

    @NotNull
    private AgeFormat ageFormat;

    @NotNull
    private GenderFormat genderFormat;

    /** Needed for cricket and football, which the sport's validator checks. Other sports have none. */
    @Valid
    private SportSpecificDetails additionalDetails;

}
