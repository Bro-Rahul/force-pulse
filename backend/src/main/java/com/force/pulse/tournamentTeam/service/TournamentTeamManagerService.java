package com.force.pulse.tournamentTeam.service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.teams.dto.AddTeamMemberToTeamRequest;
import com.force.pulse.teams.dto.RemoveTeamMemberFromTeamRequest;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.tournamentTeam.dto.TeamMembersDetailRequest;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamManagerService {

    private final TournamentTeamMemberRepo tournamentTeamMemberRepo;
    private final UsersRepo usersRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TeamPermissions teamPermissions;

    @Transactional
    public void addTeamMembers(TournamentTeams tournamentTeam, TournamentTeamRegisterationRequest request) {
        List<String> emailList = request.getPlayersList().stream().map(item -> item.getEmail()).toList();

        List<Users> availableUsers = usersRepo.findByEmailIn(emailList);
        Set<String> availableEmails = new HashSet<>(availableUsers.stream().map(item -> item.getEmail()).toList());

        List<TeamMembersDetailRequest> newRegisterations = request.getPlayersList().stream()
                .filter(item -> !availableEmails.contains(item.getEmail())).toList();

        List<Users> newRegisterUsers = newRegisterations.stream().map(item -> {
            Users user = new Users();
            user.setUsername(item.getUsername());
            user.setEmail(item.getEmail());
            user.setGender(item.getGender());
            user.setDateOfBirth(item.getDateOfBirth());
            return user;
        }).toList();

        newRegisterUsers.addAll(availableUsers);
        List<TournamentTeamMember> teamMembers = newRegisterUsers.stream().map(item -> {
            TournamentTeamMember teamMember = new TournamentTeamMember();
            teamMember.setPlayer(item);
            teamMember.setTournamentTeam(tournamentTeam);
            return teamMember;
        }).toList();

        tournamentTeamMemberRepo.saveAll(teamMembers);
    }

    @Transactional
    public ResponseEntity<Void> removeTeamMember(RemoveTeamMemberFromTeamRequest request) {
        TournamentTeams tournamentTeam = tournamentTeamRepo.findById(request.getTeamId())
                .orElseThrow(() -> new TeamsNotFoundException("Tournament Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(tournamentTeam.getTeam());
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");

        tournamentTeamMemberRepo.deleteByTournamentTeam_IdAndPlayer_Id(request.getTeamId(), request.getUserId());
        return ResponseEntity.ok().build();
    }

    public ResponseEntity<Void> addTeamMemberToTeam(AddTeamMemberToTeamRequest request) {
        TournamentTeams tournamentTeam = tournamentTeamRepo.findById(request.getTeamId())
                .orElseThrow(() -> new TeamsNotFoundException("Tournament Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(tournamentTeam.getTeam());
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");
        Users user = null;
        if (request.getUserId() != null)
            user = usersRepo.findById(request.getUserId())
                    .orElseThrow(() -> new UserNotFoundException("User Not Found to add into the team"));

        if (request.getEmail() != null && user != null)
            user = usersRepo.findByEmail(request.getEmail())
                    .orElseThrow(() -> new UserNotFoundException("User Not Found to add into the team"));

        if (user == null)
            throw new UserNotFoundException("User Not Found to add into the team");
        TournamentTeamMember member = new TournamentTeamMember();
        member.setPlayer(user);
        member.setTournamentTeam(tournamentTeam);
        tournamentTeamMemberRepo.save(member);
        return ResponseEntity.ok().build();

    }
}
