package com.force.pulse.dto.tournamentTeam;

import java.time.LocalDate;

import com.fasterxml.jackson.databind.JsonNode;
import com.force.pulse.constants.UserGender;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TeamMembersDetailRequest {

    @Email
    private String email;

    @NotBlank
    private String username;

    @NotBlank
    private UserGender gender;

    private LocalDate dateOfBirth;

    private JsonNode playerAdditionalDetails;
}
