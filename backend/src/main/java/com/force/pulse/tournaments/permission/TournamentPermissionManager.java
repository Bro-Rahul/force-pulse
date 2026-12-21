package com.force.pulse.tournaments.permission;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.tournamentAccess.repository.TournamentAccessControlRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentPermissionManager {

    private final TournamentAccessControlRepo repo;

    public boolean checkPermission(
            Tournaments tournament,
            TournamentPermission permission) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            return false;
        }

        if (!(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            return false;
        }

        TournamentAccessControl userPermissions = repo.findByTournament_IdAndUser_Id(tournament.getId(),
                userDetails.getUserId()).orElseGet(null);

        if (userPermissions == null) {
            return false;
        }
        return userPermissions.getPermissions().contains(TournamentPermission.TOURNAMENT_ADMIN)
                || userPermissions.getPermissions().stream()
                        .anyMatch(p -> p.name().equals(permission.toString()));
    }
}
