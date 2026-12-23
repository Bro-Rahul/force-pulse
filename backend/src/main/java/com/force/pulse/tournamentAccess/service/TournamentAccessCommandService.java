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
        Tournaments tournament = administeredTournament(slug);
        Users user = findUser(request);
        TournamentAccessControl access = accessControlRepo
                .findByTournament_SlugAndUser_Id(slug, user.getId())
                .orElseGet(() -> newAccess(tournament, user));

        if (!access.getPermissions().contains(request.getPermission())) {
            List<TournamentPermission> permissions = new ArrayList<>(access.getPermissions());
            permissions.add(request.getPermission());
            access.setPermissions(permissions);
        }
        accessControlRepo.save(access);
    }

    @Transactional
    public void removeCompleteAccess(String slug, Long userId) {
        administeredTournament(slug);
        TournamentAccessControl access = findAccess(slug, userId);
        if (access.getPermissions().contains(TournamentPermission.TOURNAMENT_ADMIN))
            requireAnotherAdmin(slug, userId);
        accessControlRepo.delete(access);
    }

    @Transactional
    public void patchPermission(String slug, EditUserTournamentPermission request) {
        administeredTournament(slug);
        TournamentAccessControl access = findAccess(slug, request.getUserId());
        List<TournamentPermission> permissions = new ArrayList<>(access.getPermissions());

        switch (request.getAction()) {
            case REMOVE:
                if (!permissions.remove(request.getPermission()))
                    return;
                if (request.getPermission() == TournamentPermission.TOURNAMENT_ADMIN)
                    requireAnotherAdmin(slug, request.getUserId());
                if (permissions.isEmpty()) {
                    accessControlRepo.delete(access);
                    return;
                }
                break;
            case ADD:
                if (permissions.contains(request.getPermission()))
                    return;
                permissions.add(request.getPermission());
                break;
            default:
                throw new IllegalArgumentException("NO action match");
        }
        access.setPermissions(permissions);
        accessControlRepo.save(access);
    }

    private Tournaments administeredTournament(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        if (!permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN))
            throw new AccessDeniedException("Only a tournament admin can manage access");
        return tournament;
    }

    private Users findUser(AddUserToManagerTournamentRequest request) {
        if (request.getUserId() != null)
            return usersRepo.findById(request.getUserId())
                    .orElseThrow(() -> new UserNotFoundException("No Such User Exits "));
        if (request.getEmail() == null || request.getEmail().isBlank())
            throw new IllegalArgumentException("Enter the person's email address");
        return usersRepo.findFirstByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new UserNotFoundException(
                        "No account uses this email. Ask them to sign in to Force Pulse once, then add them."));
    }

    private TournamentAccessControl findAccess(String slug, Long userId) {
        return accessControlRepo.findByTournament_SlugAndUser_Id(slug, userId)
                .orElseThrow(() -> new IllegalArgumentException("This person no longer has access to the tournament"));
    }

    /** Without an admin, nobody could publish or delete the tournament, or manage its access, again. */
    private void requireAnotherAdmin(String slug, Long userId) {
        boolean anotherAdmin = accessControlRepo.findByTournament_Slug(slug).stream()
                .anyMatch(access -> !access.getUser().getId().equals(userId)
                        && access.getPermissions().contains(TournamentPermission.TOURNAMENT_ADMIN));
        if (!anotherAdmin)
            throw new IllegalArgumentException("A tournament needs at least one admin. Make someone else an admin first.");
    }

    private TournamentAccessControl newAccess(Tournaments tournament, Users user) {
        TournamentAccessControl access = new TournamentAccessControl();
        access.setTournament(tournament);
        access.setUser(user);
        access.setPermissions(new ArrayList<>());
        return access;
    }
}
