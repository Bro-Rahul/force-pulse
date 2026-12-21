package com.force.pulse.auth.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.common.constants.ValidationErrorsCodes;
import com.force.pulse.common.dto.ApiErrors;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class AuthGlobalException {

    @ExceptionHandler(JWTTokenException.class)
    public ResponseEntity<ApiErrors> handlejwtError(JWTTokenException ex, HttpServletRequest request) {

        return ResponseEntity.badRequest().body(ApiErrors
                .builder()
                .code(ValidationErrorsCodes.JWT_TOKEN_ERROR)
                .message(ex.getMessage())
                .status(HttpStatus.BAD_REQUEST)
                .path(request.getRequestURI())
                .build());
    }
}
