package com.force.pulse.auth.dto;

import com.force.pulse.users.model.UserRoles;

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
