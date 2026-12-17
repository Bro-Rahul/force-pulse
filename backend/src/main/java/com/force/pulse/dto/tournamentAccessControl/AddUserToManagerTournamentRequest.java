package com.force.pulse.dto.tournamentAccessControl;

import com.force.pulse.constants.tournament.TournamentPermission;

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
