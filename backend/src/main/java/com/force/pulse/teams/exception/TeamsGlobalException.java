package com.force.pulse.teams.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.common.dto.ApiErrors;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class TeamsGlobalException {

    @ExceptionHandler(TeamAlreadyExistsException.class)
    public ResponseEntity<ApiErrors> handleTeamAlreadyExitsException(TeamAlreadyExistsException ex,
            HttpServletRequest request) {
        return ResponseEntity.badRequest().body(ApiErrors
                .builder()
                .code("TEAM_NAME_TAKEN")
                .message(ex.getMessage())
                .path(request.getRequestURI())
                .status(HttpStatus.BAD_REQUEST)
                .build());

    }

    @ExceptionHandler(TeamsNotFoundException.class)
    public ResponseEntity<ApiErrors> handleTeamAlreadyExitsException(
            TeamsNotFoundException ex,
            HttpServletRequest request) {
        return ResponseEntity.badRequest().body(ApiErrors
                .builder()
                .code("TEAM_NOTFOUND_TAKEN")
                .message(ex.getMessage())
                .path(request.getRequestURI())
                .status(HttpStatus.BAD_REQUEST)
                .build());

    }

}
