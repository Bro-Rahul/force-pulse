package com.force.pulse.services.tournament.general;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.tournaments.general.TournamentDetailsResponse;
import com.force.pulse.repo.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentQueryService {

    private final TournamentRepo tournamentRepo;

    public ResponseEntity<List<TournamentDetailsResponse>> getAllLiveTournaments() {
        return ResponseEntity.ok(tournamentRepo.listAllTournamentAvailable());
    }
}
