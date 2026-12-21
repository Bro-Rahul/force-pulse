package com.force.pulse.tournamentAccess.dto;

import com.force.pulse.tournamentAccess.model.TournamentPermission;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AddUserToManagerTournamentRequest {

    @NotBlank
    @NotNull
    private final Long userId;

    private final Long tournamentId;

    private TournamentPermission permission;
}
