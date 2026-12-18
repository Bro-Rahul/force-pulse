package com.force.pulse.services.tournamentMatch;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.tournamentMatches.TournamentMatchResponse;
import com.force.pulse.repo.TournamentMatchRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizerTournamentMatchQueryService {

    private final TournamentMatchRepo repo;

    public ResponseEntity<List<TournamentMatchResponse>> listAllTournamentMatches(Long tournamentId) {
        return ResponseEntity.ok(repo.findAllTournamentMatchesByTournamentId(tournamentId));
    }

}
