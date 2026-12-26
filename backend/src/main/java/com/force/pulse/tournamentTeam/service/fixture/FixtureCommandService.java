package com.force.pulse.tournamentTeam.service.fixture;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentTeam.dto.fixture.GenerateTournamentFixtureRequet;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.SportFormates;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FixtureCommandService {

    private final TournamentRepo tournamentRepo;
    private final TournamentPermissionManager permissions;
    private final LeagueFormateFixtureGenerator leagueGenerator;
    private final MatchMapper matchMapper;

    /** Generates the fixtures without saving them, so they and their matches have no ids. */
    @Transactional(readOnly = true)
    public ResponseEntity<List<FixtureResponse>> previewFixtures(GenerateTournamentFixtureRequet request) {
        Tournaments tournament = tournamentRepo.findById(request.tournamentId())
                .orElseThrow(TournamentNotFoundException::new);
        if (!permissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a tournament manager can generate fixtures");

        Map<Fixture, List<MatchResponse>> matchesByFixture = new LinkedHashMap<>();
        for (TournamentMatch match : generator(request.formate()).generateFixture(request))
            matchesByFixture.computeIfAbsent(match.getFixture(), fixture -> new ArrayList<>())
                    .add(matchMapper.toResponse(match));

        return ResponseEntity.ok(matchesByFixture.entrySet().stream()
                .map(entry -> matchMapper.toFixtureResponse(entry.getKey(), entry.getValue()))
                .toList());
    }

    private TournamentFixtureGeneratorStategy generator(SportFormates format) {
        return switch (format) {
            case LEAGUE -> leagueGenerator;
            case KNOCKOUT, LEAGUE_PLUS_KNOCKOUT -> throw new TournamentRulesViolationException(
                    "Fixtures can only be generated for the league format");
        };
    }
}
