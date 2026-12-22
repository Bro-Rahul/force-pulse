package com.force.pulse.tournamentAccess.dto;

import com.force.pulse.tournamentAccess.model.TournamentPermission;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AddUserToManagerTournamentRequest {

    @NotNull
    private final Long userId;

    @NotNull
    private TournamentPermission permission;
}
