package com.force.pulse.tournamentTeam.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** name is only needed when another team in the tournament already uses this team's name. */
public record AddTeamByCodeRequest(@NotBlank(message = "Enter the team code") String teamCode,
        @Size(max = 255) String name) {
}
