package com.force.pulse.matches.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.repository.FixtureRepo;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MatchQueryService {

    private final TournamentRepo tournamentRepo;
    private final FixtureRepo fixtureRepo;
    private final MatchRepo matchRepo;
    private final MatchMapper matchMapper;

    /** Every fixture of a tournament with its matches. */
    @Transactional(readOnly = true)
    public ResponseEntity<List<FixtureResponse>> listFixtures(String slug) {
        Tournaments tournament = tournamentRepo.findPublicTournamentBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        Map<Long, List<MatchResponse>> matches = matchRepo.findInPlayingOrder(tournament.getId()).stream()
                .collect(Collectors.groupingBy(match -> match.getFixture().getId(),
                        Collectors.mapping(matchMapper::toResponse, Collectors.toList())));
        return ResponseEntity.ok(fixtureRepo.findByTournament_IdOrderById(tournament.getId()).stream()
                .map(fixture -> matchMapper.toFixtureResponse(fixture,
                        matches.getOrDefault(fixture.getId(), List.of())))
                .toList());
    }

    @Transactional(readOnly = true)
    public ResponseEntity<MatchResponse> getMatch(Long matchId) {
        return ResponseEntity.ok(matchRepo.findById(matchId)
                .filter(match -> match.getTournament().getTournamentStatus() != TournamentStatus.DELETED)
                .map(matchMapper::toResponse)
                .orElseThrow(MatchNotFoundException::new));
    }
}
