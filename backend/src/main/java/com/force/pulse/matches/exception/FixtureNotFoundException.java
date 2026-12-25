package com.force.pulse.matches.exception;

import org.springframework.http.HttpStatus;

import com.force.pulse.common.exception.BusinessException;

public class FixtureNotFoundException extends BusinessException {

    public FixtureNotFoundException() {
        super("This fixture no longer exists", HttpStatus.NOT_FOUND, "FIXTURE_NOT_FOUND");
    }
}
