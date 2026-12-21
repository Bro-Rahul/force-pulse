package com.force.pulse.teams.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ExitTeamRequest {

    @NotNull
    private Long teamId;

    @NotNull
    private Long userId;

    private Long newAdminId;

}