package com.force.pulse.common.dto;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.http.HttpStatus;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ApiErrors {

    private HttpStatus status;

    private String message;

    private String code;

    private String path;

    @Builder.Default
    private LocalDateTime timeStamp = LocalDateTime.now();

    private Map<String, String> errors;

}
