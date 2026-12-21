package com.force.pulse.teams.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AddTeamMemberToTeamRequest {

    @NotNull
    private Long teamId;

    @Email
    public String email;

    public Long userId;

}
