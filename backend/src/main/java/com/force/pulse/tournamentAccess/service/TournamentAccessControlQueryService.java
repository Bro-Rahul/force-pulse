package com.force.pulse.tournamentAccess.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import com.force.pulse.tournamentAccess.dto.ManagerDetailsResponse;
import com.force.pulse.tournamentAccess.dto.TournamentManagersResponse;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.users.mapper.UsersMapper;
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
    private final UsersMapper usersMapper;

    public ResponseEntity<List<TournamentManagersResponse>> getTournamentManagerList(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits!"));
        // The list includes email addresses.
        if (!permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN)) {
            throw new AccessDeniedException("Only a tournament admin can see who has access");
        }
        List<TournamentAccessControl> accessList = tournamentAccessControlRepo.findByTournament_Slug(slug);

        Map<Long, TournamentManagersResponse> managerMaps = new HashMap<>();
        List<Long> userIds = new ArrayList<>();

        for (TournamentAccessControl access : accessList) {
            Long userId = access.getUser().getId();
            userIds.add(userId);
            TournamentManagersResponse temp = new TournamentManagersResponse();
            temp.setRoles(access.getPermissions());
            managerMaps.put(userId, temp);
        }
        List<ManagerDetailsResponse> details = usersRepo.getManagerDetails(userIds);
        for (int i = 0; i < details.size(); i++) {
            usersMapper.updateManagerDetails(details.get(i), managerMaps.get(details.get(i).getId()));
        }
        List<TournamentManagersResponse> response = managerMaps.entrySet().stream().map(item -> item.getValue())
                .toList();
        return ResponseEntity.ok(response);
    }

}
