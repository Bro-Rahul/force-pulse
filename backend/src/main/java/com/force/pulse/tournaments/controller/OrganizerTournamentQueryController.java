package com.force.pulse.tournaments.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse;
import com.force.pulse.tournaments.service.OrganizeTournamentQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
@Tag(name = "Tournament Organize API list", description = "Organizer list api")
@PreAuthorize("isAuthenticated()")
public class OrganizerTournamentQueryController {

    private final OrganizeTournamentQueryService service;

    @GetMapping("/managed-tournament")
    public ResponseEntity<List<TournamentDetailsResponse>> listUserManageTournaments(Authentication authentication) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        return service.listUserManageTournaments(userDetails.getUserId());
    }

    @GetMapping("/{slug}/base-detail")
    public ResponseEntity<TournamentBaseDetails> getTournamentBaseDetail(@PathVariable String slug) {
        return service.getTournamentBaseDetails(slug);
    }

    @GetMapping("/{slug}/public-detail")
    public ResponseEntity<TournamentPublicControlResponse> getTournamentPublicControl(@PathVariable String slug) {
        return service.getTournamentPublicDetail(slug);
    }
}
