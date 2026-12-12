package com.force.pulse.exceptions.sportsRoles;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.force.pulse.dto.common.ApiErrors;
import com.force.pulse.exceptions.sportsRoles.exceptions.SportRolesNotFoundException;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class SportsRolesGlobalException {

    @ExceptionHandler(SportRolesNotFoundException.class)
    public ResponseEntity<ApiErrors> handleSportsRoleNotFoundException(SportRolesNotFoundException ex,
            HttpServletRequest request) {
        return ResponseEntity
                .badRequest()
                .body(ApiErrors
                        .builder()
                        .code("SPORT_OR_ROLE_NOT_FOUND")
                        .message(ex.getMessage())
                        .path(request.getRequestURI())
                        .status(HttpStatus.BAD_REQUEST)
                        .build());
    }

}
