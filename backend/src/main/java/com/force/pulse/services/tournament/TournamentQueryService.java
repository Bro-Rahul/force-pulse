package com.force.pulse.services.tournament;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.tournaments.TournamentBaseDetails;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.repo.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentQueryService {

    private final TournamentRepo tournamentRepo;

    public ResponseEntity<TournamentBaseDetails> getTournamentBaseDetails(Long tournamentId) {
        TournamentBaseDetails tournament = tournamentRepo.findBaseDetails(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits"));

        return ResponseEntity.ok(tournament);

    }
}
