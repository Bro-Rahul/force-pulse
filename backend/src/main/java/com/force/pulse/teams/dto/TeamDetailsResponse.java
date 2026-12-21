package com.force.pulse.teams.dto;

public record TeamDetailsResponse(Long id, String slug, String banner, String name, String teamBio, String address,
        String teamAdmin, Long teamAdminId) {
}
