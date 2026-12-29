package com.force.pulse.matches.dto;

import com.force.pulse.matches.model.FixtureStage;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** stage is only used for a new fixture. Without it, a knockout tournament gets KNOCKOUT and the others LEAGUE. */
public record FixtureRequest(@NotBlank @Size(max = 100) String name, FixtureStage stage) {
}
