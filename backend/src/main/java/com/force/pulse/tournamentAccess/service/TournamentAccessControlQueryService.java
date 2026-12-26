package com.force.pulse.tournamentAccess.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import com.force.pulse.tournamentAccess.dto.ManagerDetailsResponse;
import com.force.pulse.tournamentAccess.dto.TournamentManagersResponse;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournamentAccess.mapper.TournamentAccessMapper;
import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournamentAccess.repository.TournamentAccessControlRepo;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.users.repository.UsersRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentAccessControlQueryService {

    private final TournamentAccessControlRepo tournamentAccessControlRepo;
    private final TournamentRepo tournamentRepo;
    private final TournamentPermissionManager permissionManager;
    private final UsersRepo usersRepo;
    private final TournamentAccessMapper accessMapper;

    public ResponseEntity<List<TournamentManagersResponse>> getTournamentManagerList(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits!"));
        // The list includes email addresses.
        if (!permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN)) {
            throw new AccessDeniedException("Only a tournament admin can see who has access");
        }
        List<TournamentAccessControl> accessList = tournamentAccessControlRepo.findByTournament_Slug(slug);

        Map<Long, List<TournamentPermission>> roles = accessList.stream().collect(
                Collectors.toMap(access -> access.getUser().getId(), TournamentAccessControl::getPermissions));
        return ResponseEntity.ok(usersRepo.getManagerDetails(List.copyOf(roles.keySet())).stream()
                .sorted(Comparator.comparing(ManagerDetailsResponse::getId))
                .map(details -> accessMapper.toManagerResponse(details, roles.get(details.getId())))
                .toList());
    }

}
