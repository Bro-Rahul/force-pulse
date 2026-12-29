package com.force.pulse.tournamentTeam.mapper;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.common.mapper.TextMapper;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.tournamentTeam.dto.JoinCodeResponse;
import com.force.pulse.tournamentTeam.dto.TournamentEntryResponse;
import com.force.pulse.tournamentTeam.dto.TournamentTeamDetailsRequest;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.Tournaments;

@Mapper(componentModel = "spring", uses = TextMapper.class)
public interface TournamentTeamMapper {

    /** The join code is only for those who can manage the team. */
    default TournamentEntryResponse toResponse(TournamentTeams entry, boolean canManage) {
        return toResponse(entry, canManage ? entry.getJoinCode() : null);
    }

    @Mapping(target = "id", source = "entry.id")
    @Mapping(target = "tournamentId", source = "entry.tournament.id")
    @Mapping(target = "tournamentName", source = "entry.tournament.name")
    @Mapping(target = "tournamentSlug", source = "entry.tournament.slug")
    @Mapping(target = "sport", source = "entry.tournament.sport")
    @Mapping(target = "readOnly", source = "entry.tournament.finished")
    @Mapping(target = "teamId", source = "entry.team.id")
    @Mapping(target = "teamSlug", source = "entry.team.slug")
    @Mapping(target = "adminId", source = "entry.team.teamAdmin.id")
    @Mapping(target = "adminName", source = "entry.team.teamAdmin.username")
    @Mapping(target = "teamName", source = "entry.name")
    @Mapping(target = "teamBanner", source = "entry.banner")
    @Mapping(target = "players", source = "entry.members")
    @Mapping(target = "joinCode", source = "visibleJoinCode")
    @Mapping(target = "groupId", source = "entry.group.id")
    @Mapping(target = "groupName", source = "entry.group.name")
    TournamentEntryResponse toResponse(TournamentTeams entry, String visibleJoinCode);

    @Mapping(target = "memberId", source = "id")
    @Mapping(target = "id", source = "player.id")
    @Mapping(target = "invitedPlayerId", source = "invitedPlayer.id")
    @Mapping(target = "username", source = "playerName")
    @Mapping(target = "avatar", source = "player.avatarUrl")
    @Mapping(target = "roleId", source = "role.id")
    @Mapping(target = "roleName", source = "role.name")
    TournamentEntryResponse.Player toPlayer(TournamentTeamMember member);

    JoinCodeResponse toJoinCodeResponse(TournamentTeams entry);

    /** A team made only for this tournament. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "name", source = "request.name", qualifiedByName = "trim")
    @Mapping(target = "teamBio", source = "request.teamBio")
    @Mapping(target = "address", source = "request.address")
    TournamentTeams toEntity(TournamentTeamDetailsRequest request, Tournaments tournament);

    /** A copy of an existing team. {@code name} replaces the team's own name in this tournament, if given. */
    default TournamentTeams toCopy(Teams team, Tournaments tournament, String name) {
        return toNamedCopy(team, tournament, name == null || name.isBlank() ? team.getName() : name);
    }

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "team", source = "team")
    @Mapping(target = "name", source = "entryName", qualifiedByName = "trim")
    @Mapping(target = "banner", source = "team.banner")
    @Mapping(target = "teamBio", source = "team.teamBio")
    @Mapping(target = "address", source = "team.address")
    TournamentTeams toNamedCopy(Teams team, Tournaments tournament, String entryName);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "name", source = "name", qualifiedByName = "trim")
    @Mapping(target = "teamBio", source = "teamBio")
    @Mapping(target = "address", source = "address")
    void updateDetails(TournamentTeamDetailsRequest request, @MappingTarget TournamentTeams entry);
}
