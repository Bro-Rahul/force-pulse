package com.force.pulse.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class PermissionGlobalException {

    public ResponseEntity<ApiErrors> handlePermissionException(AccessDeniedException ex, HttpServletRequest request) {

        return ResponseEntity
                .badRequest()
                .body(
                        ApiErrors
                                .builder()
                                .message(ex.getMessage())
                                .code("Permission Deny")
                                .status(HttpStatus.FORBIDDEN)
                                .path(request.getRequestURI())
                                .build());

    }

}
