package com.force.pulse.tournamentTeam.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** For making a tournament team by hand, or changing one. The team it was copied from isn't changed. */
public record TournamentTeamDetailsRequest(@NotBlank @Size(max = 255) String name, @Size(max = 255) String teamBio,
        @Size(max = 255) String address) {
}
