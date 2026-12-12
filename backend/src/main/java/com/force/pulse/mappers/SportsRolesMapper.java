package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.dto.admin.sportsRoles.ListSportsRoles;
import com.force.pulse.models.SportsRoles;

@Mapper(componentModel = "spring")
public interface SportsRolesMapper {

    @Mapping(target = "parent", source = "parentRole.name")
    public ListSportsRoles toListDTO(SportsRoles roles);
}
