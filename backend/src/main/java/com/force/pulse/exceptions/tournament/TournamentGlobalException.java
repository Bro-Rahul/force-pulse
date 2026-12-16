package com.force.pulse.exceptions.tournament;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;
import com.force.pulse.exceptions.tournament.tournamentExceptions.FailToCreateTournamentException;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class TournamentGlobalException {

    @ExceptionHandler(FailToCreateTournamentException.class)
    public ResponseEntity<ApiErrors> handleFailTournamentException(FailToCreateTournamentException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .message(ex.getMessage())
                        .path(request.getRequestURI())
                        .code("FAIL_TO_CREATE_TOURNAMENT")
                        .status(HttpStatus.BAD_REQUEST)
                        .build());
    }

    @ExceptionHandler(TournamentNotFoundException.class)
    public ResponseEntity<ApiErrors> handleTournamentNotFoundException(TournamentNotFoundException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .message(ex.getMessage())
                        .path(request.getRequestURI())
                        .code("TOURNMENT_NOT_FOUND")
                        .status(HttpStatus.BAD_REQUEST)
                        .build());
    }

}
