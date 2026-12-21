package com.force.pulse.tournamentAccess.dto;

import java.util.List;

import com.force.pulse.tournamentAccess.model.TournamentPermission;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TournamentManagersResponse {

    private String id;

    private String username;

    private String email;

    private String profile;

    private List<TournamentPermission> roles;
}
