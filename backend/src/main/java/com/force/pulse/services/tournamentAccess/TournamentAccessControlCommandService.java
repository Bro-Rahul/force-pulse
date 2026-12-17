package com.force.pulse.services.tournamentAccess;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.models.tournaments.TournamentAccessControl;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.models.users.Users;
import com.force.pulse.repo.TournamentAccessControlRepo;
import com.force.pulse.repo.TournamentRepo;
import com.force.pulse.repo.UsersRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentAccessControlCommandService {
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
}
