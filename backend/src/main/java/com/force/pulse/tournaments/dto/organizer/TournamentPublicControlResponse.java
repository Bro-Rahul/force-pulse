package com.force.pulse.tournaments.dto.organizer;

import com.force.pulse.tournaments.model.TournamentStatus;

public record TournamentPublicControlResponse(
                boolean acceptRegistrations,
                TournamentStatus tournamentStatus) {

}
