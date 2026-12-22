package com.force.pulse.teams.dto;

import com.force.pulse.tournamentCategory.model.AvailableSports;

/** What someone sees when they open an invite link. playerName is only set on a personal link. */
public record TeamInviteResponse(String teamName, String slug, String teamBanner, AvailableSports sport,
        String adminName, String playerName, String roleName) {
}
