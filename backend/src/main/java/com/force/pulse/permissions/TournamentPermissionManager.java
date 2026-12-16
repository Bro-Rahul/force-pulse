package com.force.pulse.permissions;

import com.force.pulse.constants.tournament.TournamentPermission;
import java.io.Serializable;
import java.util.List;

import org.jspecify.annotations.Nullable;
import org.springframework.security.access.PermissionEvaluator;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.force.pulse.models.tournaments.TournamentAccessControl;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.repo.TournamentAccessControlRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentPermissionManager
        implements PermissionEvaluator {

    private final TournamentAccessControlRepo repo;

    @Override
    public boolean hasPermission(
            Authentication authentication,
            @Nullable Object targetDomainObject,
            Object permission) {

        if (!(targetDomainObject instanceof Tournaments tournament)) {
            return false;
        }

        return checkPermission(
                authentication,
                tournament.getId(),
                permission);
    }

    @Override
    public boolean hasPermission(
            Authentication authentication,
            Serializable targetId,
            String targetType,
            Object permission) {

        if (!"TournamentAccessControl".equals(targetType)) {
            return false;
        }

        if (!(targetId instanceof Number id)) {
            return false;
        }

        return checkPermission(
                authentication,
                id.longValue(),
                permission);
    }

    private boolean checkPermission(
            Authentication authentication,
            Long tournamentId,
            Object permission) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            return false;
        }

        if (!(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            return false;
        }

        TournamentAccessControl accessControl = repo.findByTournament_Id(tournamentId)
                .orElse(null);

        if (accessControl == null) {
            return false;
        }

        List<TournamentPermission> permissions = accessControl.getPermissionsList()
                .get(userDetails.getUserId());

        if (permissions == null || permissions.isEmpty()) {
            return false;
        }
        return permissions.contains(TournamentPermission.TOURNAMENT_ADMIN)
                || permissions.stream()
                        .anyMatch(p -> p.name().equals(permission.toString()));
    }
}
