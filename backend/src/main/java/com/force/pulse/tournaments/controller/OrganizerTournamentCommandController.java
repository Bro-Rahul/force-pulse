package com.force.pulse.tournaments.controller;

import java.util.List;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournaments.dto.organizer.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.organizer.CreatedTournamentResponse;
import com.force.pulse.tournaments.dto.organizer.UpdateTournamentStatusRequest;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.tournaments.service.OrganizeTournamentCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
@Tag(name = "Tournament Organize API", description = "Organizer api to create the new tournaments")
public class OrganizerTournamentCommandController {

    private final OrganizeTournamentCommandService service;

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/create")
    public ResponseEntity<CreatedTournamentResponse> createNewTournament(
            @RequestPart("bannerImage") MultipartFile bannerImage,
            @Valid @RequestPart("tournamentDetails") CreateNewTournamentRequest request,
            @RequestPart(name = "logoImage", required = false) MultipartFile logoImage,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        return service.createTournament(request, userDetails.getUserId(), bannerImage, logoImage);
    }

    @PatchMapping("/{slug}/tournament-detail")
    public ResponseEntity<TournamentBaseDetails> updateTournamentBaseDetail(
            @PathVariable String slug,
            @Valid @RequestBody TournamentBaseDetails baseDetails) {
        return service.updateTournamentBaseDetails(slug, baseDetails);
    }

    /** Sets the sport, format and number of teams. */
    @PatchMapping("/{slug}/sport-detail")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<TournamentSportDetails> updateSportDetails(@PathVariable String slug,
            @Valid @RequestBody TournamentSportDetails request) {
        return service.updateSportDetails(slug, request);
    }

    /** Replaces the whole list. */
    @PutMapping("/{slug}/facilities")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> updateFacilities(@PathVariable String slug,
            @RequestBody List<@NotNull @Valid Facility> facilities) {
        return service.updateFacilities(slug, facilities);
    }

    /** Hides the tournament everywhere (status DELETED); the record is kept. */
    @DeleteMapping("/{slug}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteTournament(@PathVariable String slug) {
        return service.deleteTournament(slug);
    }

    /**
     * Makes a tournament live (LIVE), upcoming again (DRAFT) or finished
     * (COMPLETED).
     * Finishing can't be undone.
     */
    @PatchMapping("/{slug}/status")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> updateTournamentStatus(
            @PathVariable String slug,
            @Valid @RequestBody UpdateTournamentStatusRequest request) {
        return service.updateTournamentStatus(slug, request.status());
    }

    @PatchMapping("/{slug}/logo")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> updateTournamentLogo(@PathVariable String slug,
            @RequestPart MultipartFile logoImage) {
        return service.updateTournamentLogo(slug, logoImage);
    }

    @PatchMapping("/{slug}/banner")
    public ResponseEntity<Void> updateTournamentBanner(
            @PathVariable String slug,
            @RequestPart MultipartFile bannerImage) {

        return service.updateTournamentBanner(slug, bannerImage);
    }
}
