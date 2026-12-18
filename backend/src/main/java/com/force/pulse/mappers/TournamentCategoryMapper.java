package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.dto.tournamentCategories.CreateTournamentCategoryRequest;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.models.tournaments.Tournaments;

@Mapper(componentModel = "spring")
public interface TournamentCategoryMapper {

    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "id", ignore = true)
    public TournamentCategory toEntity(CreateTournamentCategoryRequest request, Tournaments tournament);

    public void updateTournamentCategoryDetails(CreateTournamentCategoryRequest request,
            @MappingTarget TournamentCategory category);

}
