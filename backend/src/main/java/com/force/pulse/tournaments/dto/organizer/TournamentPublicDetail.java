package com.force.pulse.tournaments.dto.organizer;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.tournaments.model.TournamentStatus;

/** Everything on a tournament's public page. */
public record TournamentPublicDetail(@JsonUnwrapped TournamentBaseDetails baseDetails, TournamentStatus tournamentStatus,
        long registeredTeams, TournamentSportDetails sportDetail, Integer qualifiersPerGroup,
        List<Facility> facilities, List<Official> officials) {

    /** Someone who runs the tournament, with how to reach them. Anyone can see this, signed in or not. */
    public record Official(Long id, String username, String profile, String email, String phoneNumber,
            List<TournamentPermission> roles) {
    }
}
