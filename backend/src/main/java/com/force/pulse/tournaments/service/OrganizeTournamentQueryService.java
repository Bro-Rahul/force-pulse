package com.force.pulse.tournaments.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournaments.dto.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.TournamentBaseDetails;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.repository.TournamentRepo;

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
