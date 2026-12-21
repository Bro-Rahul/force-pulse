package com.force.pulse.teams.dto;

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

    @NotBlank
    @NotNull
    private String teamBio;

    @NotNull
    @NotBlank
    private String address;
}
