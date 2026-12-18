package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.dto.tournamentMatches.CreateTournamentMatchRequest;
import com.force.pulse.models.tournaments.TournamentMatches;
import com.force.pulse.models.tournaments.Tournaments;

@Mapper(componentModel = "spring")
public interface TournamentMatchMapper {

    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "id", ignore = true)
    public TournamentMatches toEntity(CreateTournamentMatchRequest request, Tournaments tournament);

    public void updateTournamentMatchDetails(CreateTournamentMatchRequest request,
            @MappingTarget TournamentMatches match);

}
