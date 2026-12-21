package com.force.pulse.common.exception;

import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

import com.force.pulse.common.dto.ApiErrors;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;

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

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrors> handleConstraintViolationError(
            ConstraintViolationException ex,
            HttpServletRequest request) {

        Map<String, String> errors = ex.getConstraintViolations()
                .stream()
                .collect(Collectors.toMap(
                        violation -> violation.getPropertyPath().toString(),
                        ConstraintViolation::getMessage,
                        (existing, replacement) -> existing));

        return ResponseEntity.badRequest()
                .body(ApiErrors.builder()
                        .code("CONSTRAINTVIOLATION_ERROR")
                        .path(request.getRequestURI())
                        .status(HttpStatus.BAD_REQUEST)
                        .message("Validation failed")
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

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrors> handleUnreadableBody(
            HttpMessageNotReadableException ex, HttpServletRequest request) {

        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .message("Request body is missing or invalid.")
                        .path(request.getRequestURI())
                        .code("INVALID_REQUEST_BODY")
                        .build());
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ApiErrors> handleMissingPart(
            MissingServletRequestPartException ex, HttpServletRequest request) {

        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .message(ex.getRequestPartName()
                                + " is required.")
                        .path(request.getRequestURI())
                        .code("INVALID_REQUEST_BODY")
                        .build());
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ApiErrors> handleMultipart(
            MultipartException ex, HttpServletRequest request) {

        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .message("INVALID_MULTIPART_REQUEST")
                        .path(request.getRequestURI())
                        .code("Invalid multipart request.")
                        .build());
    }
}
