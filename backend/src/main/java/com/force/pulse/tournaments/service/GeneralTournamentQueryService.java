package com.force.pulse.tournaments.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentQueryService {

    private final TournamentRepo tournamentRepo;

    /** Only signed-in users get the organisers' phone numbers. */
    public ResponseEntity<List<TournamentDetailsResponse>> getAllLiveTournaments(boolean signedIn) {
        List<TournamentDetailsResponse> tournaments = tournamentRepo.listAllTournamentAvailable();
        return ResponseEntity.ok(signedIn ? tournaments
                : tournaments.stream().map(TournamentDetailsResponse::withoutPhone).toList());
    }

    public ResponseEntity<TournamentBaseDetails> getLiveTournament(String slug, boolean signedIn) {
        TournamentBaseDetails tournament = tournamentRepo.findLiveTournamentBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        return ResponseEntity.ok(signedIn ? tournament : tournament.withoutPhone());
    }
}
