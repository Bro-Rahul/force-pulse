package com.force.pulse.controllers.tournamentAccessControl;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.tournamentAccessControl.TournamentManagersResponse;
import com.force.pulse.services.tournamentAccess.TournamentAccessControlQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
@Tag(name = "Tournament Access Manager List", description = "List the user who have access to tournament")
public class TournamentAccessQueryController {

    private final TournamentAccessControlQueryService service;

    @GetMapping("/{tournamentId}/access-control")
    public ResponseEntity<List<TournamentManagersResponse>> getTournamentPermissionList(
            @PathVariable Long tournamentId) {
        return service.getTournamentManagerList(tournamentId);
    }

}
