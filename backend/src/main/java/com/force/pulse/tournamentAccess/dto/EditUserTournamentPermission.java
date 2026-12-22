package com.force.pulse.tournamentAccess.dto;

import com.force.pulse.common.constants.PermissionActions;
import com.force.pulse.tournamentAccess.model.TournamentPermission;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EditUserTournamentPermission {

    @NotNull
    private TournamentPermission permission;

    @NotNull
    private Long userId;

    @NotNull
    private PermissionActions action;

}
