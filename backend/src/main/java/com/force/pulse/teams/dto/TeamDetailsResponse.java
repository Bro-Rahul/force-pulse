package com.force.pulse.teams.dto;

import com.force.pulse.tournamentCategory.model.AvailableSports;

public record TeamDetailsResponse(Long id, String slug, String banner, String name, String teamBio, String address,
        String teamAdmin, Long teamAdminId, AvailableSports sport) {
}
