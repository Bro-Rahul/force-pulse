package com.force.pulse.services.tournamentAccess;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import com.force.pulse.dto.tournamentAccessControl.ManagerDetailsResponse;
import com.force.pulse.dto.tournamentAccessControl.TournamentManagersResponse;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.mappers.UsersMapper;
import com.force.pulse.models.tournaments.TournamentAccessControl;
import com.force.pulse.repo.TournamentAccessControlRepo;
import com.force.pulse.repo.TournamentRepo;
import com.force.pulse.repo.UsersRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentAccessControlQueryService {

    private final TournamentAccessControlRepo tournamentAccessControlRepo;
    private final TournamentRepo tournamentRepo;
    private final UsersRepo usersRepo;
    private final UsersMapper usersMapper;

    public ResponseEntity<List<TournamentManagersResponse>> getTournamentManagerList(Long tournamentId) {
        if (!tournamentRepo.existsById(tournamentId)) {
            throw new TournamentNotFoundException("No Such Tournament Exits!");
        }
        List<TournamentAccessControl> accessList = tournamentAccessControlRepo.findByTournament_Id(tournamentId);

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
