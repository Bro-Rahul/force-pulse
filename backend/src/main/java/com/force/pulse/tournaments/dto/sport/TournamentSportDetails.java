package com.force.pulse.tournaments.dto.sport;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.tournaments.model.SportFormates;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * The tournament's sport, format and number of teams. additionalDetails is a SportSpecificDetails, needed for cricket and
 * football.
 */
public record TournamentSportDetails(
        @NotNull AvailableSports sport,
        @NotNull SportFormates format,
        @NotNull @Min(2) Integer totalTeams,
        Object additionalDetails) {
}
