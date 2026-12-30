package com.force.pulse.matches.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.repository.FixtureRepo;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.SportFormates;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FixtureQueryService {

    private final TournamentRepo tournamentRepo;
    private final FixtureRepo fixtureRepo;
    private final MatchRepo matchRepo;
    private final MatchMapper matchMapper;

    /** Every fixture of a tournament with its matches. */
    @Transactional(readOnly = true)
    public List<FixtureResponse> listFixtures(String slug) {
        Tournaments tournament = tournamentRepo.findPublicTournamentBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        Map<Long, List<MatchResponse>> matches = matchRepo.findInPlayingOrder(tournament.getId()).stream()
                .collect(Collectors.groupingBy(match -> match.getFixture().getId(),
                        Collectors.mapping(matchMapper::toResponse, Collectors.toList())));
        return fixtureRepo.findByTournament_IdOrderById(tournament.getId()).stream()
                .map(fixture -> matchMapper.toFixtureResponse(fixture,
                        matches.getOrDefault(fixture.getId(), List.of())))
                .toList();
    }

    /**
     * The knockout's teams come from the league, so the league can't change under
     * them.
     */
    public void checkLeagueOpen(Tournaments tournament) {
        if (tournament.getFormat() == SportFormates.LEAGUE_PLUS_KNOCKOUT
                && fixtureRepo.existsByTournament_IdAndStage(tournament.getId(), FixtureStage.KNOCKOUT))
            throw new TournamentRulesViolationException(
                    "The knockout has been created, so the league can't be changed. Clear the knockout first");
    }
}
