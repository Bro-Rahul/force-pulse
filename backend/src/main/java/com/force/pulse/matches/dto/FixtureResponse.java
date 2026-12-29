package com.force.pulse.matches.dto;

import java.util.List;

import com.force.pulse.matches.model.FixtureStage;

/** Its matches are in playing order; those without a time are last. */
public record FixtureResponse(Long id, String name, FixtureStage stage, List<MatchResponse> matches) {
}
