package com.force.pulse.dto.tournamentAccessControl;

import com.force.pulse.constants.tournament.TournamentPermission;

import lombok.Data;

@Data
public class EditUserPermission {

    private Long accessControlId;

    private TournamentPermission permission;

    private Long userId;

    private String action;

}
