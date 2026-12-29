package com.force.pulse.matches.dto;

import java.util.List;

import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchSlot;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * Every round of one stage, first to last. It replaces what was saved for that stage; an empty list only clears it.
 * groups and qualifiersPerGroup are for the league stage of a league + knockout, and both can be left out.
 */
public record SaveFixturesRequest(
        @NotNull FixtureStage stage,
        @Positive Integer qualifiersPerGroup,
        @Size(max = 64) List<@NotNull @Valid Group> groups,
        @NotNull @Size(max = 500) List<@NotNull @Valid Round> fixtures) {

    /** teamIds are tournament team ids. */
    public record Group(@NotBlank @Size(max = 50) String name, @NotEmpty List<@NotNull Long> teamIds) {
    }

    /** Its matches are in bracket order, from the top. */
    public record Round(@NotBlank @Size(max = 100) String name,
            @NotEmpty @Size(max = 500) List<@NotNull @Valid DrawnMatch> matches) {
    }

    /**
     * key is any text that is unique in the request. The winner goes on to the match with nextKey, in a later round.
     * A knockout place without a team is to be decided. A team with a bye is simply in its first match's round.
     */
    public record DrawnMatch(@NotBlank String key, Long teamAId, Long teamBId, String nextKey, MatchSlot nextSlot) {
    }
}
