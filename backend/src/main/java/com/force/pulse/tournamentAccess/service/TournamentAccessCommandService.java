package com.force.pulse.tournamentAccess.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentAccess.dto.EditUserPermission;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournaments.model.Tournaments;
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
    private final UsersRepo usersRepo;

    // The organiser becomes the first TOURNAMENT_ADMIN of the tournament
    public void createAccessControlForTournament(Tournaments tournament, Users organiser) {
        TournamentAccessControl accessControl = new TournamentAccessControl();
        accessControl.setTournament(tournament);
        accessControl.setUser(organiser);
        accessControl.setPermissions(new ArrayList<>(List.of(TournamentPermission.TOURNAMENT_ADMIN)));
        accessControlRepo.save(accessControl);
    }

    @Transactional
    public void assignPermissionToUser(Long tournamentId, Long userId, TournamentPermission permission) {
        TournamentAccessControl access = accessControlRepo.findByTournament_IdAndUser_Id(tournamentId, userId)
                .orElseGet(() -> newAccess(tournamentId, userId));

        if (!access.getPermissions().contains(permission)) {
            // copy so we never mutate an immutable list
            List<TournamentPermission> permissions = new ArrayList<>(access.getPermissions());
            permissions.add(permission);
            access.setPermissions(permissions);
        }
        accessControlRepo.save(access);
    }

    private TournamentAccessControl newAccess(Long tournamentId, Long userId) {
        Tournaments tournament = tournamentRepo.findById(tournamentId)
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
    public void removeCompleteAccess(Long accessControlId) {
        accessControlRepo.deleteById(accessControlId);
    }

    @Transactional
    public void patchPermission(EditUserPermission permission) {

        TournamentAccessControl accessControl = accessControlRepo.findById(permission.getAccessControlId())
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        switch (permission.getAction()) {
            case "REMOVE":
                List<TournamentPermission> updatedPermissions = accessControl.getPermissions().stream()
                        .filter(item -> item.name().equals(permission.getPermission().name())).toList();
                accessControl.setPermissions(updatedPermissions);
                accessControlRepo.save(accessControl);
                break;
            case "ADD":
                if (!accessControl.getPermissions().contains(permission.getPermission())) {
                    List<TournamentPermission> newPermission = new ArrayList<>(accessControl.getPermissions());
                    newPermission.add(permission.getPermission());
                    accessControl.setPermissions(newPermission);
                    accessControlRepo.save(accessControl);
                }
                break;
            default:
                break;
        }
    }
}
