package com.force.pulse.tournamentCategory.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.tournamentCategory.dto.CreateTournamentCategoryRequest;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournaments.model.Tournaments;

@Mapper(componentModel = "spring")
public interface TournamentCategoryMapper {

    // The service sets the slug. Without the ignore, MapStruct would copy the
    // tournament's slug into the category.
    @Mapping(target = "slug", ignore = true)
    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "id", ignore = true)
    public TournamentCategory toEntity(CreateTournamentCategoryRequest request, Tournaments tournament);

    @Mapping(target = "slug", ignore = true)
    public void updateTournamentCategoryDetails(CreateTournamentCategoryRequest request,
            @MappingTarget TournamentCategory category);

}
