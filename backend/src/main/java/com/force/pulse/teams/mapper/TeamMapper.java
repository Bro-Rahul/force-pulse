package com.force.pulse.teams.mapper;

import java.util.List;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.common.mapper.TextMapper;
import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.dto.InvitePlayerRequest;
import com.force.pulse.teams.dto.InvitedPlayerResponse;
import com.force.pulse.teams.dto.TeamInviteResponse;
import com.force.pulse.teams.dto.TeamJoinPreviewResponse;
import com.force.pulse.teams.dto.TeamResponse;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring", uses = TextMapper.class)
public interface TeamMapper {

    @Mapping(target = "teamAdmin", source = "user")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "teamBio", source = "request.teamBio", qualifiedByName = "trimToEmpty")
    @Mapping(target = "address", source = "request.address", qualifiedByName = "trimToEmpty")
    public Teams toEntity(CreateNewTeamRequest request, Users user);

    /** Not the sport, which can't be changed, or the slug, which the service keeps unique. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "name", source = "name")
    @Mapping(target = "teamBio", source = "teamBio", qualifiedByName = "trimToEmpty")
    @Mapping(target = "address", source = "address", qualifiedByName = "trimToEmpty")
    public void updateDetails(CreateNewTeamRequest request, @MappingTarget Teams team);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "team", source = "team")
    @Mapping(target = "player", source = "player")
    @Mapping(target = "role", source = "role")
    public TeamMembers toMember(Teams team, Users player, SportsRoles role);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "team", source = "team")
    @Mapping(target = "name", source = "request.name", qualifiedByName = "trim")
    @Mapping(target = "phoneNumber", source = "phone")
    @Mapping(target = "role", source = "role")
    public InvitedPlayer toInvitedPlayer(InvitePlayerRequest request, Teams team, String phone, SportsRoles role);

    public InvitedPlayerResponse toInvitedPlayerResponse(InvitedPlayer player);

    public TeamSlugResponse toSlugResponse(Teams team);

    @Mapping(target = "teamName", source = "name")
    @Mapping(target = "teamBanner", source = "banner")
    @Mapping(target = "adminName", source = "teamAdmin.username")
    public TeamJoinPreviewResponse toJoinPreview(Teams team);

    @Mapping(target = "teamName", source = "team.name")
    @Mapping(target = "slug", source = "team.slug")
    @Mapping(target = "teamBanner", source = "team.banner")
    @Mapping(target = "sport", source = "team.sport")
    @Mapping(target = "adminName", source = "team.teamAdmin.username")
    @Mapping(target = "playerName", source = "name")
    @Mapping(target = "roleName", source = "role.name")
    public TeamInviteResponse toInviteResponse(InvitedPlayer player);

    /** Only the owner gets the team code, and the invited players' numbers and links. */
    default TeamResponse toTeamResponse(Teams team, List<TeamMembers> players, List<InvitedPlayer> invitedPlayers,
            boolean isOwner) {
        List<TeamResponse.InvitedPlayerDetail> invited = invitedPlayers.stream()
                .map(player -> isOwner ? toInvitedPlayerDetail(player) : toPublicInvitedPlayerDetail(player))
                .toList();
        return toTeamResponse(team, players, invited, isOwner ? team.getTeamCode() : null);
    }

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
    @Mapping(target = "sport", source = "team.sport")
    @Mapping(target = "teamCode", source = "visibleTeamCode")
    @Mapping(target = "invitedPlayers", source = "invited")
    public TeamResponse toTeamResponse(Teams team, List<TeamMembers> players,
            List<TeamResponse.InvitedPlayerDetail> invited, String visibleTeamCode);

    @Mapping(target = "id", source = "player.id")
    @Mapping(target = "username", source = "player.username")
    @Mapping(target = "avatar", source = "player.avatarUrl")
    @Mapping(target = "roleId", source = "role.id")
    @Mapping(target = "roleName", source = "role.name")
    public TeamResponse.PlayerDetail toPlayerDetail(TeamMembers member);

    @Mapping(target = "roleId", source = "role.id")
    @Mapping(target = "roleName", source = "role.name")
    public TeamResponse.InvitedPlayerDetail toInvitedPlayerDetail(InvitedPlayer player);

    @Mapping(target = "roleId", source = "role.id")
    @Mapping(target = "roleName", source = "role.name")
    @Mapping(target = "phoneNumber", ignore = true)
    @Mapping(target = "inviteToken", ignore = true)
    public TeamResponse.InvitedPlayerDetail toPublicInvitedPlayerDetail(InvitedPlayer player);
}
