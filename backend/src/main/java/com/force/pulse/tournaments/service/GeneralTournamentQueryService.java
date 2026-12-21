package com.force.pulse.tournaments.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournaments.dto.TournamentDetailsResponse;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentQueryService {

    private final TournamentRepo tournamentRepo;

    public ResponseEntity<List<TournamentDetailsResponse>> getAllLiveTournaments() {
        return ResponseEntity.ok(tournamentRepo.listAllTournamentAvailable());
    }
}
