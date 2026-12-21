package com.force.pulse.teams.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TeamAdminTransferRequest {

    @NotNull
    public Long newAdminId;

    @NotNull
    public Long teamId;
}
