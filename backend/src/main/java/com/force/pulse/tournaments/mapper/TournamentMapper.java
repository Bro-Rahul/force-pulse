
package com.force.pulse.tournaments.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.tournaments.dto.organizer.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface TournamentMapper {

    @Mapping(target = "banner", source = "bannerURL")
    @Mapping(target = "logo", source = "logoURL")
    @Mapping(target = "tournamentOrganizer", source = "user")
    @Mapping(target = "city", source = "request.city")
    @Mapping(target = "id", ignore = true)
    public Tournaments toEntity(CreateNewTournamentRequest request, Users user, String bannerURL, String logoURL);

    // Has the same field names as the tournament.
    public void updateSportDetails(TournamentSportDetails details, @MappingTarget Tournaments tournament);

    public TournamentSportDetails toSportDetails(Tournaments tournament);

    // The service sets the slug. Copying it here could flush a duplicate slug
    // before the service has checked that it is free.
    // The banner has its own endpoint.
    @Mapping(target = "slug", ignore = true)
    @Mapping(target = "banner", ignore = true)
    public void updateTournamentBaseDetails(TournamentBaseDetails details, @MappingTarget Tournaments tournament);
}