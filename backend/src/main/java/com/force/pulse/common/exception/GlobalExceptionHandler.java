package com.force.pulse.common.exception;

import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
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

/**
 * Single, centralized exception handler for the whole application.
 *
 * Domain errors extend {@link BusinessException} and carry their own HTTP
 * status and error code, so they are all handled by one method. Framework
 * exceptions (validation, security, request parsing) are handled below.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiErrors> handleBusinessException(BusinessException ex, HttpServletRequest request) {
        return build(ex.getStatus(), ex.getCode(), ex.getMessage(), request, null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrors> handleValidationException(MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        Map<String, String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        error -> String.valueOf(error.getDefaultMessage()),
                        (existing, replacement) -> existing));

        return build(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Validation Error", request, errors);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrors> handleConstraintViolationError(ConstraintViolationException ex,
            HttpServletRequest request) {

        Map<String, String> errors = ex.getConstraintViolations()
                .stream()
                .collect(Collectors.toMap(
                        violation -> violation.getPropertyPath().toString(),
                        ConstraintViolation::getMessage,
                        (existing, replacement) -> existing));

        return build(HttpStatus.BAD_REQUEST, "CONSTRAINTVIOLATION_ERROR", "Validation failed", request, errors);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrors> handleDataIntegrityViolation(DataIntegrityViolationException ex,
            HttpServletRequest request) {
        System.out.println(ex.getMessage());
        System.out.println(ex);
        return build(HttpStatus.CONFLICT, "DATA_INTEGRITY_ERROR", "Database constraint violation", request, null);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiErrors> handleIllegalArgumentException(IllegalArgumentException ex,
            HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "ILLEGALAUGMENTS_EXCEPTIONS", ex.getMessage(), request, null);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrors> handleUnreadableBody(HttpMessageNotReadableException ex,
            HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_REQUEST_BODY", "Request body is missing or invalid.", request,
                null);
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ApiErrors> handleMissingPart(MissingServletRequestPartException ex,
            HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_REQUEST_BODY", ex.getRequestPartName() + " is required.",
                request, null);
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<ApiErrors> handleMultipart(MultipartException ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_MULTIPART_REQUEST", "Invalid multipart request.", request,
                null);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiErrors> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        return build(HttpStatus.FORBIDDEN, "PERMISSION_DENIED", ex.getMessage(), request, null);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiErrors> handleRuntimeException(RuntimeException ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "RUNTIME_ERROR", ex.getMessage(), request, null);
    }

    private ResponseEntity<ApiErrors> build(HttpStatus status, String code, String message,
            HttpServletRequest request, Map<String, String> errors) {

        return ResponseEntity
                .status(status)
                .body(ApiErrors
                        .builder()
                        .status(status)
                        .code(code)
                        .message(message)
                        .path(request.getRequestURI())
                        .errors(errors)
                        .build());
    }
}
