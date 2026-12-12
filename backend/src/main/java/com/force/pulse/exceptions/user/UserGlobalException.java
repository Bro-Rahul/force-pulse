package com.force.pulse.exceptions.user;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class UserGlobalException {

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ApiErrors> handleUserNotFoundException(UserNotFoundException ex, HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .message(ex.getMessage())
                        .code("USER_NOT_FOUND")
                        .status(HttpStatus.BAD_REQUEST)
                        .path(request.getRequestURI())
                        .build());
    }

}
