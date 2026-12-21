package com.force.pulse.dto.teams;

public record TeamDetailsResponse(Long id, String slug, String banner, String name, String teamBio, String address,
        String teamAdmin, Long teamAdminId) {
}
