package com.force.pulse.tournaments.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.tournaments.service.OrganizeTournamentQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
@Tag(name = "Tournament Organize API list", description = "Organizer list api")
@PreAuthorize("isAuthenticated()")
public class OrganizerTournamentQueryController {

    private final OrganizeTournamentQueryService service;

    /** Everything the edit form needs, for users who may edit the tournament. */
    @GetMapping({ "/{slug}/tournament-detail", "/{slug}/base-detail" })
    public ResponseEntity<TournamentBaseDetails> getTournamentBaseDetails(@PathVariable String slug) {
        return ResponseEntity.ok(service.getTournamentBaseDetails(slug));
    }

    @GetMapping("/{slug}/sport-detail")
    public ResponseEntity<TournamentSportDetails> getSportDetails(@PathVariable String slug) {
        return ResponseEntity.ok(service.getSportDetails(slug));
    }

    @GetMapping("/{slug}/facilities")
    public ResponseEntity<List<Facility>> getFacilities(@PathVariable String slug) {
        return ResponseEntity.ok(service.getFacilities(slug));
    }

    @GetMapping("/managed-tournament")
    public ResponseEntity<List<TournamentDetailsResponse>> listUserManageTournaments(Authentication authentication) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        return ResponseEntity.ok(service.listUserManageTournaments(userDetails.getUserId()));
    }

    @GetMapping("/{slug}/public-detail")
    public ResponseEntity<TournamentPublicControlResponse> getTournamentPublicControl(@PathVariable String slug) {
        return ResponseEntity.ok(service.getTournamentPublicDetail(slug));
    }

}
