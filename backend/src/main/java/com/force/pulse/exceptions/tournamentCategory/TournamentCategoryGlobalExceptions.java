package com.force.pulse.exceptions.tournamentCategory;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class TournamentCategoryGlobalExceptions {

    @ExceptionHandler(TournamentCategoryNotFoundException.class)
    public ResponseEntity<ApiErrors> handleTournamentCategoryNotFound(TournamentCategoryNotFoundException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(
                        ApiErrors
                                .builder()
                                .code("CATEGORY_NOT_FOUND")
                                .message(ex.getMessage())
                                .status(HttpStatus.BAD_REQUEST)
                                .path(request.getRequestURI())
                                .build());

    }

}
