package com.force.pulse.teams.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TeamMemberAlreadyExitsInTeamException extends BusinessException {

    private static final HttpStatus STATUS = HttpStatus.CONFLICT;
    private static final String CODE = "TEAM_PLAYER_ALREADY_IN_TEAM";

    public TeamMemberAlreadyExitsInTeamException() {
        this("Team Player Already present in the team");
    }

    public TeamMemberAlreadyExitsInTeamException(String message) {
        super(message, STATUS, CODE);
    }
}
