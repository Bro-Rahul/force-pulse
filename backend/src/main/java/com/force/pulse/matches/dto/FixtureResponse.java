package com.force.pulse.matches.dto;

import java.util.List;

/** Its matches are in playing order; those without a time are last. */
public record FixtureResponse(Long id, String name, List<MatchResponse> matches) {
}
