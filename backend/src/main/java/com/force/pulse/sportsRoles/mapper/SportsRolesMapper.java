package com.force.pulse.sportsRoles.mapper;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.model.SportsRoles;

@Mapper(componentModel = "spring")
public interface SportsRolesMapper {

    @Mapping(target = "parent", source = "parentRole.name")
    @Mapping(target = "parentId", source = "parentRole.id")
    public SportsRoleDTO toListDTO(SportsRoles roles);

    /** parentRole is null for a top-level sport. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "name", source = "roleName")
    @Mapping(target = "parentRole", source = "parentRole")
    public SportsRoles toEntity(String roleName, SportsRoles parentRole);
}
