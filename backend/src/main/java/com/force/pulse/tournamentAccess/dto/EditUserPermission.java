package com.force.pulse.tournamentAccess.dto;

import com.force.pulse.tournamentAccess.model.TournamentPermission;

import lombok.Data;

@Data
public class EditUserPermission {

    private Long accessControlId;

    private TournamentPermission permission;

    private Long userId;

    private String action;

}
