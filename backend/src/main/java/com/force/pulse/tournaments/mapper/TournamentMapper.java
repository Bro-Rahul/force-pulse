
package com.force.pulse.tournaments.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.tournaments.dto.organizer.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.organizer.CreatedTournamentResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicDetail;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournaments.model.TournamentMetaDetail;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface TournamentMapper {

    @Mapping(target = "banner", source = "bannerURL")
    @Mapping(target = "logo", source = "logoURL")
    @Mapping(target = "tournamentOrganizer", source = "user")
    @Mapping(target = "city", source = "request.city")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "metaDetail", source = "request.facilities")
    public Tournaments toEntity(CreateNewTournamentRequest request, Users user, String bannerURL, String logoURL);

    default TournamentMetaDetail toMetaDetail(List<Facility> facilities) {
        return new TournamentMetaDetail(facilities);
    }

    public CreatedTournamentResponse toCreatedResponse(Tournaments tournament);

    @Mapping(target = "baseDetails", source = "details")
    @Mapping(target = "tournamentStatus", source = "tournament.tournamentStatus")
    @Mapping(target = "registeredTeams", source = "registeredTeams")
    @Mapping(target = "sportDetail", source = "tournament")
    @Mapping(target = "qualifiersPerGroup", source = "tournament.qualifiersPerGroup")
    @Mapping(target = "facilities", source = "tournament.metaDetail.facilities")
    @Mapping(target = "officials", source = "accesses")
    public TournamentPublicDetail toPublicDetail(TournamentBaseDetails details, Tournaments tournament,
            long registeredTeams, List<TournamentAccessControl> accesses);

    @Mapping(target = "id", source = "user.id")
    @Mapping(target = "username", source = "user.username")
    @Mapping(target = "profile", source = "user.avatarUrl")
    @Mapping(target = "email", source = "user.email")
    @Mapping(target = "phoneNumber", source = "user.phoneNumber")
    @Mapping(target = "roles", source = "permissions")
    public TournamentPublicDetail.Official toOfficial(TournamentAccessControl access);

    // Has the same field names as the tournament. The qualifiers are saved with the fixtures.
    @Mapping(target = "qualifiersPerGroup", ignore = true)
    public void updateSportDetails(TournamentSportDetails details, @MappingTarget Tournaments tournament);

    public TournamentSportDetails toSportDetails(Tournaments tournament);

    // The service sets the slug. Copying it here could flush a duplicate slug
    // before the service has checked that it is free.
    // The banner has its own endpoint.
    @Mapping(target = "slug", ignore = true)
    @Mapping(target = "banner", ignore = true)
    public void updateTournamentBaseDetails(TournamentBaseDetails details, @MappingTarget Tournaments tournament);
}