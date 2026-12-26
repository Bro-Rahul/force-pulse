package com.force.pulse.tournamentTeam.service.fixture;

import java.util.List;

import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.tournamentTeam.dto.fixture.GenerateTournamentFixtureRequet;

public interface TournamentFixtureGeneratorStategy {

    List<TournamentMatch> generateFixture(GenerateTournamentFixtureRequet fixtureRequet);
}
