package com.force.pulse.matches.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FixtureRequest(@NotBlank @Size(max = 100) String name) {
}
