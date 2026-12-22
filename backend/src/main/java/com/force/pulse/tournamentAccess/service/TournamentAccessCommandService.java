package com.force.pulse.tournamentAccess.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentAccess.dto.AddUserToManagerTournamentRequest;
import com.force.pulse.tournamentAccess.dto.EditUserTournamentPermission;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.users.model.Users;
import com.force.pulse.tournamentAccess.repository.TournamentAccessControlRepo;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.users.repository.UsersRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentAccessCommandService {
    private final TournamentAccessControlRepo accessControlRepo;
    private final TournamentRepo tournamentRepo;
    private final TournamentPermissionManager permissionManager;
    private final UsersRepo usersRepo;

    // The organiser becomes the first TOURNAMENT_ADMIN of the tournament
    @Transactional
    public void createAccessControlForTournament(Tournaments tournament, Users organiser) {
        TournamentAccessControl accessControl = new TournamentAccessControl();
        accessControl.setTournament(tournament);
        accessControl.setUser(organiser);
        accessControl.setPermissions(new ArrayList<>(List.of(TournamentPermission.TOURNAMENT_ADMIN)));
        accessControlRepo.save(accessControl);
    }

    @Transactional
    public void assignPermissionToUser(String slug, AddUserToManagerTournamentRequest request) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        boolean hasPermission = permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN);
        if(!hasPermission) throw new AccessDeniedException("Permission Deny");
        TournamentAccessControl access = accessControlRepo
                .findByTournament_SlugAndUser_Id(slug, request.getUserId())
                .orElseGet(() -> newAccess(slug, request.getUserId()));

        if (!access.getPermissions().contains(request.getPermission())) {
            List<TournamentPermission> permissions = new ArrayList<>(access.getPermissions());
            permissions.add(request.getPermission());
            access.setPermissions(permissions);
        }
        accessControlRepo.save(access);
    }

    private TournamentAccessControl newAccess(String slug, Long userId) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits!"));
        Users user = usersRepo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("No Such User Exits "));
        TournamentAccessControl access = new TournamentAccessControl();
        access.setTournament(tournament);
        access.setUser(user);
        access.setPermissions(new ArrayList<>());
        return access;
    }

    @Transactional
    public void removeCompleteAccess(String slug, Long userId) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        boolean hasPermission = permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN);
        if(!hasPermission) throw new AccessDeniedException("Permission Deny");
        accessControlRepo.deleteByTournament_SlugAndUser_Id(slug, userId);

    }

    @Transactional
    public void patchPermission(String slug, EditUserTournamentPermission request) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        boolean hasPermission = permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN);
        if(!hasPermission) throw new AccessDeniedException("Permission Deny");

        TournamentAccessControl accessControl = accessControlRepo
                .findByTournament_SlugAndUser_Id(slug, request.getUserId())
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "User is not Present in the tournaments Permissions List Or Tournament Not Found"));

        switch (request.getAction()) {
            case REMOVE:
                List<TournamentPermission> updatedPermissions = accessControl.getPermissions().stream()
                        .filter(item -> !item.name().equals(request.getPermission().name())).toList();
                accessControl.setPermissions(updatedPermissions);
                if(updatedPermissions.isEmpty()) {
                    accessControlRepo.deleteById(accessControl.getId());
                    return;
                }
                accessControlRepo.save(accessControl);
                break;
            case ADD:
                if (!accessControl.getPermissions().contains(request.getPermission())) {
                    List<TournamentPermission> newPermission = new ArrayList<>(accessControl.getPermissions());
                    newPermission.add(request.getPermission());
                    accessControl.setPermissions(newPermission);
                    accessControlRepo.save(accessControl);
                }
                break;
            default:
                throw new IllegalArgumentException("NO action match");
        }
    }
}
