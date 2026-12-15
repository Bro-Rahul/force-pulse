package com.force.pulse.dto.sportsRoles;

import java.util.List;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AddSportsRoleRequest {

    private List<@NotNull Long> playerSportsRolesIds;
}
