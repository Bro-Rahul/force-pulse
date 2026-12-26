package com.force.pulse.tournamentTeam.dto.fixture;

import com.force.pulse.tournaments.model.SportFormates;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** numberOfRounds is how many times each pair of teams meets; 1 when left out. */
public record GenerateTournamentFixtureRequet(
        @NotNull Long tournamentId,
        @NotNull SportFormates formate,
        @Positive @Max(10) Long numberOfRounds) {

}
