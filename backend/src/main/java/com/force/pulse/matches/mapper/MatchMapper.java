package com.force.pulse.matches.mapper;

import java.util.List;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.common.mapper.TextMapper;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.MatchRequest;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.tournamentTeam.model.TournamentTeams;

@Mapper(componentModel = "spring", uses = TextMapper.class)
public interface MatchMapper {

    @Mapping(target = "matches", source = "matches")
    FixtureResponse toFixtureResponse(Fixture fixture, List<MatchResponse> matches);

    @Mapping(target = "fixtureId", source = "fixture.id")
    @Mapping(target = "fixtureName", source = "fixture.name")
    @Mapping(target = "tournamentName", source = "tournament.name")
    @Mapping(target = "tournamentSlug", source = "tournament.slug")
    @Mapping(target = "venue", expression = "java(venueOf(match))")
    @Mapping(target = "winnerId", source = "winner.id")
    @Mapping(target = "stage", source = "fixture.stage")
    @Mapping(target = "nextMatchId", source = "nextMatch.id")
    MatchResponse toResponse(TournamentMatch match);

    MatchResponse.Team toTeam(TournamentTeams team);

    /** The teams are loaded by the service, which also checks that they are in the tournament. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "teamA", source = "teamA")
    @Mapping(target = "teamB", source = "teamB")
    @Mapping(target = "startTime", source = "request.startTime")
    @Mapping(target = "venue", source = "request.venue", qualifiedByName = "trimToNull")
    void updateMatch(MatchRequest request, TournamentTeams teamA, TournamentTeams teamB,
            @MappingTarget TournamentMatch match);

    /** A match without its own venue is played at the tournament's. */
    default String venueOf(TournamentMatch match) {
        return match.getVenue() == null ? match.getTournament().getVenue() : match.getVenue();
    }
}
