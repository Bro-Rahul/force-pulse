package com.force.pulse.tournaments.model;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Details that are only ever shown, saved as JSON. */
public record TournamentMetaDetail(List<Facility> facilities) {

    public TournamentMetaDetail {
        facilities = facilities == null ? List.of() : List.copyOf(facilities);
    }

    public record Facility(@NotBlank @Size(max = 100) String name, @Size(max = 500) String description) {
    }
}
