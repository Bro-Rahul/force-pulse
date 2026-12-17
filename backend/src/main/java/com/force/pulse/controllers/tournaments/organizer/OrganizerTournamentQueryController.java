package com.force.pulse.controllers.tournaments.organizer;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.tournaments.general.TournamentDetailsResponse;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.services.tournament.organizer.OrganizeTournamentQueryService;

import lombok.RequiredArgsConstructor;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
public class OrganizerTournamentQueryController {

    private final OrganizeTournamentQueryService service;

    @GetMapping("/managed-tournament")
    public ResponseEntity<List<TournamentDetailsResponse>> listUserManageTournaments(Authentication authentication) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        return service.listUserManageTournaments(userDetails.getUserId());
    }

}
