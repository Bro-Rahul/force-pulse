package com.force.pulse.tournaments.dto.organizer;

import java.time.LocalDateTime;

import com.force.pulse.tournaments.model.TournamentStatus;

public record TournamentDetailsResponse(Long id, String name, String description, String slug, String banner,
                TournamentStatus tournamentStatus, LocalDateTime startDate, LocalDateTime endDate, String city,
                String venue, String logo, String organiserName, String organiserPhone) {

        public TournamentDetailsResponse withoutPhone() {
                return new TournamentDetailsResponse(id, name, description, slug, banner, tournamentStatus, startDate,
                                endDate, city, venue, logo, organiserName, null);
        }
}
