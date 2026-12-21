package com.force.pulse.teams.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.dto.TeamResponse;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface TeamMapper {

    @Mapping(target = "teamAdmin", source = "user")
    @Mapping(target = "id", ignore = true)
    public Teams toEntity(CreateNewTeamRequest request, Users user);

    /**
     * Team details with its admin and players. Players are passed separately
     * because Teams has no players collection (they live in TeamMembers).
     * A team without an admin gets null adminName / adminId.
     */
    @Mapping(target = "teamName", source = "team.name")
    @Mapping(target = "teamBanner", source = "team.banner")
    @Mapping(target = "teamBio", source = "team.teamBio")
    @Mapping(target = "slug", source = "team.slug")
    @Mapping(target = "address", source = "team.address")
    @Mapping(target = "adminName", source = "team.teamAdmin.username")
    @Mapping(target = "adminId", source = "team.teamAdmin.id")
    @Mapping(target = "teamPlayers", source = "players")
    @Mapping(target = "teamId", source = "team.id")
    public TeamResponse toTeamResponse(Teams team, List<Users> players);

    @Mapping(target = "avatar", source = "avatarUrl")
    public TeamResponse.PlayerDetail toPlayerDetail(Users player);
}
