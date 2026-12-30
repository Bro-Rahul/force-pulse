package com.force.pulse.matches.permission;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;

import lombok.RequiredArgsConstructor;

/** Who may arrange a tournament's fixtures and matches, and who may score them. */
@Component
@RequiredArgsConstructor
public class MatchPermission {

    private final TournamentPermissionManager permissions;

    public void checkCanEdit(Tournaments tournament) {
        if (!permissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a tournament manager can arrange matches");
    }

    /** Editors can score too. */
    public void checkCanScore(Tournaments tournament) {
        if (!permissions.hasPermission(tournament, TournamentPermission.SCORER)
                && !permissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a scorer or tournament manager can change a match's status");
    }
}
