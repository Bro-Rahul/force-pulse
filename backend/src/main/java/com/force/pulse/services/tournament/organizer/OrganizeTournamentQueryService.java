package com.force.pulse.services.tournament.organizer;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.tournaments.general.TournamentDetailsResponse;
import com.force.pulse.dto.tournaments.organize.TournamentBaseDetails;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.repo.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizeTournamentQueryService {

    private final TournamentRepo tournamentRepo;

    public ResponseEntity<List<TournamentDetailsResponse>> listUserManageTournaments(Long userId) {
        return ResponseEntity.ok(tournamentRepo.listAllTournamentsManagedByUser(userId));

    }

    public ResponseEntity<TournamentBaseDetails> getTournamentBaseDetails(Long tournamentId) {
        TournamentBaseDetails tournament = tournamentRepo.findBaseDetails(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits"));

        return ResponseEntity.ok(tournament);

    }
}
