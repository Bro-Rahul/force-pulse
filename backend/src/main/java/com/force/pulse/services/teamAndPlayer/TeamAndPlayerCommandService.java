package com.force.pulse.services.teamAndPlayer;

import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.exceptions.teams.exceptions.TeamsNotFoundException;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.teams.TeamsAndPlayers;
import com.force.pulse.models.users.Users;
import com.force.pulse.permissions.TeamPermissions;
import com.force.pulse.repo.TeamsAndPlayersRepo;
import com.force.pulse.repo.TeamsRepo;
import com.force.pulse.repo.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamAndPlayerCommandService {

    private final TeamsAndPlayersRepo teamsAndPlayersRepo;
    private final TeamsRepo teamsRepo;
    private final UsersRepo usersRepo;
    private final TeamPermissions teamPermissions;

    @Transactional
    public void addPlayerToTeams(Teams team, List<Users> playersList) {
        List<TeamsAndPlayers> teamsAndPlayers = playersList.stream().map(player -> {
            TeamsAndPlayers teamAndPlayer = new TeamsAndPlayers();
            teamAndPlayer.setPlayer(player);
            teamAndPlayer.setTeam(team);
            return teamAndPlayer;
        }).toList();
        teamsAndPlayersRepo.saveAll(teamsAndPlayers);
    }

    @Transactional
    public void removePlayer(Long userId, Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException());
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team Admin can remove the player from teams ");
        long deleted = teamsAndPlayersRepo
                .deleteByTeam_IdAndPlayer_Id(teamId, userId);

        if (deleted == 0) {
            throw new RuntimeException("Player not found in this team");
        }
        return;
    }

    @Transactional
    public void transferTeamAdmin(Long userId, Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException());
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team Admin can do this ");
        Users newAdmin = usersRepo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User Not Found to assign admin"));
        team.setTeamAdmin(newAdmin);
        teamsRepo.save(team);

    }

    @Transactional
    public void addPlayerToTeams(Long userId, Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException());
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team Admin can remove the player from teams ");

        TeamsAndPlayers newTeamPlayer = teamsAndPlayersRepo.findByTeam_IdAndPlayer_Id(teamId, userId).orElse(null);
        if (newTeamPlayer == null) {
            Users user = usersRepo.findById(userId)
                    .orElseThrow(() -> new UserNotFoundException("User Not Found To add into teams"));
            TeamsAndPlayers player = new TeamsAndPlayers();
            player.setPlayer(user);
            player.setTeam(team);
            teamsAndPlayersRepo.save(player);
        }
        return;
    }

}
