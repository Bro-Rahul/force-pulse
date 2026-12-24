package com.force.pulse.teams.dto;

import com.force.pulse.common.model.AvailableSports;

/** What someone sees before joining a team with its code. */
public record TeamJoinPreviewResponse(String teamName, String slug, String teamBanner, AvailableSports sport,
        String adminName) {
}
