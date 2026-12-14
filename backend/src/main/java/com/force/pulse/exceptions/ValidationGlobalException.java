package com.force.pulse.exceptions;

import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class ValidationGlobalException {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrors> handleValidationException(MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        Map<String, String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        FieldError::getDefaultMessage,
                        (existing, replacement) -> existing));
        return ResponseEntity
                .badRequest()
                .body(
                        ApiErrors
                                .builder()
                                .code("VALIDATION_ERROR")
                                .message("Validation Error")
                                .path(request.getRequestURI())
                                .status(HttpStatus.BAD_REQUEST)
                                .errors(errors)
                                .build());

    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrors> handleDataIntegrityViolation(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(
                        ApiErrors.builder()
                                .code("DATA_INTEGRITY_ERROR")
                                .message("Database constraint violation")
                                .path(request.getRequestURI())
                                .status(HttpStatus.CONFLICT)
                                .build());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiErrors> handleIllegalArugumentException(IllegalArgumentException ex,
            HttpServletRequest request) {

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(
                        ApiErrors.builder()
                                .code("ILLEGALAUGMENTS_EXCEPTIONS")
                                .message(ex.getMessage())
                                .path(request.getRequestURI())
                                .status(HttpStatus.BAD_REQUEST)
                                .build());
    }
}
