package com.force.pulse.tournamentAccess.mapper;

import java.util.List;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.tournamentAccess.dto.ManagerDetailsResponse;
import com.force.pulse.tournamentAccess.dto.TournamentManagersResponse;
import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface TournamentAccessMapper {

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "user", source = "user")
    @Mapping(target = "permissions", source = "permissions")
    TournamentAccessControl toEntity(Tournaments tournament, Users user, List<TournamentPermission> permissions);

    @Mapping(target = "roles", source = "roles")
    TournamentManagersResponse toManagerResponse(ManagerDetailsResponse details, List<TournamentPermission> roles);
}
