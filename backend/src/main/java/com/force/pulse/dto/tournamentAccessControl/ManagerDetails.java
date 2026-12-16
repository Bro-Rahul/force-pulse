package com.force.pulse.dto.tournamentAccessControl;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ManagerDetails {

    private Long id;

    private String username;

    private String email;

    private String profile;

}
