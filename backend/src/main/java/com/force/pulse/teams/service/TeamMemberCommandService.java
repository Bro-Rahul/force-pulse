package com.force.pulse.teams.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import com.force.pulse.teams.dto.AddTeamMemberToTeamRequest;
import com.force.pulse.teams.dto.ExitTeamRequest;
import com.force.pulse.teams.dto.RemoveTeamMemberFromTeamRequest;
import com.force.pulse.teams.dto.TeamAdminTransferRequest;
import com.force.pulse.teams.exception.TeamMemberAlreadyExitsInTeamException;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.users.model.Users;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamMemberCommandService {
    private final TeamMembersRepo teamMembersRepo;
    private final TeamsRepo teamsRepo;
    private final UsersRepo usersRepo;
    private final TeamPermissions teamPermissions;

    @Transactional
    public void addPlayerToTeams(Teams team, List<Users> playersList) {
        List<TeamMembers> teamMembers = playersList.stream().map(player -> {
            TeamMembers teamMember = new TeamMembers();
            teamMember.setPlayer(player);
            teamMember.setTeam(team);
            return teamMember;
        }).toList();
        teamMembersRepo.saveAll(teamMembers);
    }

    @Transactional
    public ResponseEntity<Void> removeTeamMemberFromTeam(RemoveTeamMemberFromTeamRequest request) {
        Teams team = teamsRepo.findById(request.getTeamId()).orElseThrow(() -> new TeamsNotFoundException());
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team Admin can remove the player from teams ");
        long deleted = teamMembersRepo
                .deleteByTeam_IdAndPlayer_Id(request.getTeamId(), request.getUserId());

        if (deleted == 0) {
            throw new RuntimeException("Player not found in this team");
        }
        return ResponseEntity.ok().build();
    }

    @Transactional
    public ResponseEntity<Void> transferTeamAdmin(TeamAdminTransferRequest request) {
        Teams team = teamsRepo.findById(request.getTeamId()).orElseThrow(() -> new TeamsNotFoundException());
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team Admin can do this ");
        Users newAdmin = usersRepo.findById(request.getNewAdminId())
                .orElseThrow(() -> new UserNotFoundException("User Not Found to assign admin"));
        team.setTeamAdmin(newAdmin);
        teamsRepo.save(team);
        return ResponseEntity.ok().build();

    }

    @Transactional
    public ResponseEntity<Void> addPlayerToTeams(AddTeamMemberToTeamRequest request) {
        Teams team = teamsRepo.findById(request.getTeamId()).orElseThrow(TeamsNotFoundException::new);
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team Admin can remove the player from teams ");

        TeamMembers newTeamPlayer = null;
        if (request.getUserId() != null) {
            newTeamPlayer = teamMembersRepo.findByTeam_IdAndPlayer_Id(request.getTeamId(), request.getUserId())
                    .orElse(null);
        }
        if (request.getEmail() != null && newTeamPlayer == null) {
            newTeamPlayer = teamMembersRepo.findByTeam_IdAndPlayer_Email(request.getTeamId(), request.getEmail())
                    .orElse(null);
        }
        if (newTeamPlayer != null) {
            throw new TeamMemberAlreadyExitsInTeamException();
        }

        Users user = null;

        if (request.getUserId() != null) {
            user = usersRepo.findById(request.getUserId())
                    .orElseThrow(() -> new UserNotFoundException("User Not Found with the provided id"));

        }

        if (request.getEmail() != null) {
            user = usersRepo.findByEmail(request.getEmail())
                    .orElseThrow(() -> new UserNotFoundException("User Not found with the provided email"));
        }

        TeamMembers player = new TeamMembers();
        player.setPlayer(user);
        player.setTeam(team);
        teamMembersRepo.save(player);
        return ResponseEntity.ok().build();
    }

    @Transactional
    public ResponseEntity<Void> exitFromTeam(ExitTeamRequest request) {
        Teams team = teamsRepo.findById(request.getTeamId())
                .orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        if (team.getTeamAdmin().getId().equals(request.getUserId())) {
            if (request.getNewAdminId() == null)
                throw new IllegalArgumentException("Please provide new Admin Id to assign the team admin");
            Users newAdmin = usersRepo.findById(request.getNewAdminId())
                    .orElseThrow(() -> new UserNotFoundException("Enter an valid new Admin Id"));
            team.setTeamAdmin(newAdmin);
            teamsRepo.save(team);
        }
        teamMembersRepo.deleteByTeam_IdAndPlayer_Id(request.getTeamId(), request.getUserId());
        return ResponseEntity.ok().build();

    }

}
