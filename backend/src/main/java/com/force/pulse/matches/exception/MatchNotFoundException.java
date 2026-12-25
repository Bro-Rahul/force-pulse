package com.force.pulse.matches.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class MatchNotFoundException extends BusinessException {

    public MatchNotFoundException() {
        super("This match no longer exists", HttpStatus.NOT_FOUND, "MATCH_NOT_FOUND");
    }
}
