package com.force.pulse.controllers.tournaments;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.dto.tournamentAccessControl.TournamentManagers;
import com.force.pulse.services.tournamentAccess.TournamentAccessControlQueryService;
import lombok.RequiredArgsConstructor;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/tournaments")
@RequiredArgsConstructor
public class TournamentQueryController {

    private final TournamentAccessControlQueryService service;

    @GetMapping("/{tournamentId}")
    public ResponseEntity<List<TournamentManagers>> getPermissionsList(@PathVariable Long tournamentId) {
        return service.getTournamentManagerList(tournamentId);
    }

}
