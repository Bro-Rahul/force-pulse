package com.force.pulse.dto.teams;

import jakarta.validation.constraints.Email;
import lombok.Data;

@Data
public class TeamRegisterationRequest {

    @Email
    private String email;

    private String gender;

    private Integer age;

}