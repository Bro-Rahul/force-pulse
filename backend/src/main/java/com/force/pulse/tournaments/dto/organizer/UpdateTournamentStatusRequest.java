package com.force.pulse.tournaments.dto.organizer;

import com.force.pulse.tournaments.model.TournamentStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateTournamentStatusRequest(@NotNull TournamentStatus status) {
}
