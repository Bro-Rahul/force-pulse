package com.force.pulse.dto.admin.sportsRoles;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SportsRoleDTO {

    @NotBlank
    public String name;

    public String parent;
}
