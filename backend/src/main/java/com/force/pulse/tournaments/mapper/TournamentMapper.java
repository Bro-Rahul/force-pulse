
package com.force.pulse.tournaments.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.tournaments.dto.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.TournamentBaseDetails;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface TournamentMapper {

    @Mapping(target = "banner", source = "bannerURL")
    @Mapping(target = "tournamentOrganizer", source = "user")
    @Mapping(target = "city", source = "request.city")
    @Mapping(target = "id", ignore = true)
    public Tournaments toEntity(CreateNewTournamentRequest request, Users user, String bannerURL);

    public void updateTournamentBaseDetails(TournamentBaseDetails details, @MappingTarget Tournaments tournament);
}