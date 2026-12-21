package com.force.pulse.teams.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RemoveTeamMemberFromTeamRequest {

    public Long userId;

    public Long teamId;

}
