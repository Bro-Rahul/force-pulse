package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.dto.Forcefacility.FacilitiesDemandsRequest;
import com.force.pulse.models.FacilitiesDemands;
import com.force.pulse.models.tournaments.Tournaments;

@Mapper(componentModel = "spring")
public interface FacilitiesMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "tournament", source = "tournaments")
    @Mapping(target = "name", source = "request.name")
    @Mapping(target = "description", source = "request.description")
    public FacilitiesDemands toEntity(FacilitiesDemandsRequest request, Tournaments tournaments);

}
