package com.force.pulse.services.tournamentAccess;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import com.force.pulse.dto.tournamentAccessControl.ManagerDetails;
import com.force.pulse.dto.tournamentAccessControl.TournamentManagers;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.mappers.UsersMapper;
import com.force.pulse.models.tournaments.TournamentAccessControl;
import com.force.pulse.repo.TournamentAccessControlRepo;
import com.force.pulse.repo.UsersRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentAccessControlQueryService {

    private final TournamentAccessControlRepo tournamentAccessControlRepo;
    private final UsersRepo usersRepo;
    private final UsersMapper usersMapper;

    public ResponseEntity<List<TournamentManagers>> getTournamentManagerList(Long tournamentId) {
        TournamentAccessControl accessControl = tournamentAccessControlRepo.findByTournament_Id(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits!"));

        Map<Long, TournamentManagers> managerMaps = new HashMap<>();
        List<Long> userIds = new ArrayList<>();

        for (var entry : accessControl.getPermissionsList().entrySet()) {
            userIds.add(entry.getKey());
            TournamentManagers temp = new TournamentManagers();
            temp.setRoles(entry.getValue());
            managerMaps.put(entry.getKey(), temp);
        }
        List<ManagerDetails> details = usersRepo.getManagerDetails(userIds);
        for (int i = 0; i < details.size(); i++) {
            usersMapper.updateManagerDetails(details.get(i), managerMaps.get(details.get(i).getId()));
        }
        List<TournamentManagers> response = managerMaps.entrySet().stream().map(item -> item.getValue()).toList();
        return ResponseEntity.ok(response);
    }

}
