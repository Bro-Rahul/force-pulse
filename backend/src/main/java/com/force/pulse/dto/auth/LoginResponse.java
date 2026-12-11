package com.force.pulse.dto.auth;

import com.force.pulse.constants.UserRoles;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginResponse {

    private String id;

    private String username;

    private String email;

    private String avatarUrl;

    private boolean profileCreated;

    private UserRoles userRole;

    private String token;
}
