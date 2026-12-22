package com.force.pulse.teams.dto;

import com.force.pulse.tournamentCategory.model.AvailableSports;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateNewTeamRequest {

    @NotBlank
    @NotNull
    private String name;

    @NotNull
    private AvailableSports sport;

    private String teamBio;

    private String address;
}
