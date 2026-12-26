package com.force.pulse.tournamentTeam.service.fixture;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.tournamentTeam.dto.fixture.GenerateTournamentFixtureRequet;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

/**
 * Round robin: every team plays every other team once per requested round. Each
 * matchday gets its own fixture,
 * and no team plays twice in it. Nothing is saved here; the fixtures must be
 * saved before their matches.
 */
@Component
@RequiredArgsConstructor
public class LeagueFormateFixtureGenerator implements TournamentFixtureGeneratorStategy {

    private final TournamentRepo tournamentRepo;

    private final TournamentTeamRepo tournamentTeamRepo;

    @Override
    public List<TournamentMatch> generateFixture(GenerateTournamentFixtureRequet fixtureRequet) {
        Tournaments tournament = tournamentRepo.findById(fixtureRequet.tournamentId())
                .orElseThrow(TournamentNotFoundException::new);

        List<TournamentTeams> tournamentTeams = tournamentTeamRepo
                .findByTournament_IdOrderById(fixtureRequet.tournamentId());
        if (tournament.getTotalTeams() != tournamentTeams.size())
            throw new IllegalArgumentException(
                    "Total Number of Team is not match with the total team required for the tournaments");
        int size = tournament.getTotalTeams();
        if (size % 2 != 0) {
            size++;
            tournamentTeams.add(null);
        }

        // How many times each pair of teams meets.
        long rounds = fixtureRequet.numberOfRounds() == null ? 1 : fixtureRequet.numberOfRounds();
        List<TournamentMatch> matches = new ArrayList<>();
        int matchday = 1;
        for (long round = 0; round < rounds; round++) {
            for (int day = 0; day < size - 1; day++) {
                Fixture fixture = new Fixture(tournament, "Matchday " + matchday++);
                for (int i = 0; i < size / 2; i++) {
                    TournamentTeams first = tournamentTeams.get(i);
                    TournamentTeams second = tournamentTeams.get(size - 1 - i);
                    if (first == null || second == null)
                        continue; // bye
                    // Share out the team A side, and swap it each time the same teams meet again.
                    boolean swap = (round + (i == 0 ? day : i)) % 2 != 0;
                    TournamentMatch match = new TournamentMatch(fixture);
                    match.setTeamA(swap ? second : first);
                    match.setTeamB(swap ? first : second);
                    matches.add(match);
                }
                rotate(tournamentTeams);
            }
        }
        return matches;
    }

    /**
     * Moves every team but the first one place right, so size - 1 rotations give
     * the original order again.
     */
    private void rotate(List<TournamentTeams> tournamentTeams) {
        int last = tournamentTeams.size() - 1;
        reverse(tournamentTeams, 1, last);
        reverse(tournamentTeams, 2, last);
    }

    private void reverse(List<TournamentTeams> tournamentTeams, int start, int end) {
        while (start < end) {
            TournamentTeams temp = tournamentTeams.get(start);
            tournamentTeams.set(start, tournamentTeams.get(end));
            tournamentTeams.set(end, temp);
            start++;
            end--;
        }
    }

}
