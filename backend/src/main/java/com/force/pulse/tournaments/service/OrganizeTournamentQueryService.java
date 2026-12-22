package com.force.pulse.tournaments.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;

import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse;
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

    public ResponseEntity<TournamentBaseDetails> getTournamentBaseDetails(@PathVariable String slug) {
        TournamentBaseDetails tournament = tournamentRepo.findTournamentBaseDetailBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits"));
        return ResponseEntity.ok(tournament);
    }

    public ResponseEntity<TournamentPublicControlResponse> getTournamentPublicDetail(String slug) {
        TournamentPublicControlResponse response = tournamentRepo.getTournamentPublicDetail(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        return ResponseEntity.ok(response);
    }

}
