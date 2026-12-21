package com.force.pulse.sportsRoles.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.model.SportsRoles;

@Mapper(componentModel = "spring")
public interface SportsRolesMapper {

    @Mapping(target = "parent", source = "parentRole.name")
    @Mapping(target = "parentId", source = "parentRole.id")
    public SportsRoleDTO toListDTO(SportsRoles roles);
}
