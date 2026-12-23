package com.force.pulse.tournamentTeam.dto;

/** The new team, and its entry in the tournament category. */
public record TeamRegisterationResponse(Long tournamentTeamId, Long teamId, String teamSlug) {
}
