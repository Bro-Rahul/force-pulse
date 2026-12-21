package com.force.pulse.tournamentCategory.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.common.dto.ApiErrors;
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

    @ExceptionHandler(TournamentCategoryFullException.class)
    public ResponseEntity<ApiErrors> handleTournamentCategoryFullException(TournamentCategoryFullException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(
                        ApiErrors
                                .builder()
                                .code("CATEGORY_FULL")
                                .message(ex.getMessage())
                                .status(HttpStatus.BAD_REQUEST)
                                .path(request.getRequestURI())
                                .build());

    }

    @ExceptionHandler(TournamentCategoryRulesViolationException.class)
    public ResponseEntity<ApiErrors> handleTournamentCategoryFullException(
            TournamentCategoryRulesViolationException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(
                        ApiErrors
                                .builder()
                                .code("CATEGORY_RULE_FORMATE_VIOLATED")
                                .message(ex.getMessage())
                                .status(HttpStatus.BAD_REQUEST)
                                .path(request.getRequestURI())
                                .build());

    }

}
