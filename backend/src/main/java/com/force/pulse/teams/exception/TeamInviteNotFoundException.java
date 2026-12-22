package com.force.pulse.teams.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class TeamInviteNotFoundException extends BusinessException {

    public TeamInviteNotFoundException() {
        super("This invite link is no longer valid", HttpStatus.NOT_FOUND, "TEAM_INVITE_NOT_FOUND");
    }
}
