package com.force.pulse.tournamentTeam.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/** Registers a new team, with its players, for a tournament category. */
@Data
public class TeamRegisterationRequest {

    @NotBlank(message = "Enter the team's name")
    @Size(max = 60, message = "Use 60 characters or fewer")
    private String teamName;

    @NotEmpty(message = "Add the team's players")
    @Valid
    private List<@NotNull PlayerRegisterationRequest> playersList;

}
