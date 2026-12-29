package com.force.pulse.scoreBoard.dto;

import com.force.pulse.scoreBoard.constants.FootBallPeriod;
import com.force.pulse.scoreBoard.constants.GoalMethod;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** What meta must have for each football event. */
public final class FootBallMeta {

    private FootBallMeta() {
    }

    public record MatchTime(@NotNull FootBallPeriod period, @NotNull @Min(0) @Max(150) Integer minute,
            @Min(0) @Max(60) Integer additionalMinute) {
    }

    public record Goal(@NotNull GoalMethod scoringMethod, @Size(max = 50) String goalTechnique,
            @NotNull @Valid MatchTime matchTime) {
    }

    public record Card(@Size(max = 100) String reason, @NotNull @Valid MatchTime matchTime) {
    }

    public record Substitution(@NotNull Long playerOutId, @NotNull Long playerInId,
            @NotNull @Valid MatchTime matchTime) {
    }

    public record ShootoutKick(@NotNull Boolean scored) {
    }

    public record Segment(@NotNull FootBallPeriod segmentType) {
    }
}
