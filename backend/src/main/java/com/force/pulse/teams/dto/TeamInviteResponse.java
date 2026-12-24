package com.force.pulse.teams.dto;

import com.force.pulse.common.model.AvailableSports;

/** What someone sees when they open their personal invite link. */
public record TeamInviteResponse(String teamName, String slug, String teamBanner, AvailableSports sport,
        String adminName, String playerName, String roleName) {
}
