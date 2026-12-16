package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.dto.sportsRoles.SportsRoleDTO;
import com.force.pulse.models.users.SportsRoles;

@Mapper(componentModel = "spring")
public interface SportsRolesMapper {

    @Mapping(target = "parent", source = "parentRole.name")
    @Mapping(target = "parentId", source = "parentRole.id")
    public SportsRoleDTO toListDTO(SportsRoles roles);
}
