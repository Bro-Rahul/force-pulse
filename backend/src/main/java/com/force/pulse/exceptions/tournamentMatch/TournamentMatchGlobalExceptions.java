package com.force.pulse.exceptions.tournamentMatch;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;
import com.force.pulse.exceptions.tournamentMatch.exceptions.TournamentMatchNotFoundException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class TournamentMatchGlobalExceptions {

    @ExceptionHandler(TournamentMatchNotFoundException.class)
    public ResponseEntity<ApiErrors> handleTournamentMatchNotFound(TournamentMatchNotFoundException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(
                        ApiErrors
                                .builder()
                                .code("MATCH_NOT_FOUND")
                                .message(ex.getMessage())
                                .status(HttpStatus.BAD_REQUEST)
                                .path(request.getRequestURI())
                                .build());

    }

}
