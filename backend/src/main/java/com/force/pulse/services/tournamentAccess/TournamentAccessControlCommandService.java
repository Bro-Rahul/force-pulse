package com.force.pulse.services.tournamentAccess;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.models.tournaments.TournamentAccessControl;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.models.users.Users;
import com.force.pulse.repo.TournamentAccessControlRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentAccessControlCommandService {
    private final TournamentAccessControlRepo accessControlRepo;

    public void createAccessControlForTournament(Tournaments tournament, Users organiser) {
        TournamentAccessControl accessControl = new TournamentAccessControl();
        accessControl.setTournament(tournament);
        Map<Long, List<TournamentPermission>> permissions = new HashMap<>();
        permissions.put(organiser.getId(), List.of(TournamentPermission.TOURNAMENT_ADMIN));
        accessControlRepo.save(accessControl);
    }

    public void assignPermissionToUser(Long tournamentId, Long userId, TournamentPermission permission) {
        TournamentAccessControl tournamentControl = accessControlRepo.findById(tournamentId).orElseThrow();
        if (tournamentControl.getPermissionsList().containsKey(userId)) {
            if (!tournamentControl.getPermissionsList().get(userId).contains(permission)) {
                tournamentControl.getPermissionsList().get(userId).add(permission);
                accessControlRepo.save(tournamentControl);
            }
            return;
        }
        tournamentControl.getPermissionsList().put(userId, List.of(permission));
        accessControlRepo.save(tournamentControl);
        return;
    }
}
