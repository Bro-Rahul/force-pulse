package com.force.pulse.tournaments.dto.organizer;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.tournaments.model.TournamentStatus;

/** Everything on a tournament's public page. */
public record TournamentPublicDetail(@JsonUnwrapped TournamentBaseDetails baseDetails, TournamentStatus tournamentStatus,
        long registeredTeams, TournamentSportDetails sportDetail,
        List<Facility> facilities) {
}
