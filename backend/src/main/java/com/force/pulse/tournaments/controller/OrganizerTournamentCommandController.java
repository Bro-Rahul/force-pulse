package com.force.pulse.tournaments.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournaments.dto.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.TournamentBaseDetails;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.tournaments.service.OrganizeTournamentCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
@Tag(name = "Tournament Organize API", description = "Organizer api to create the new tournaments")
public class OrganizerTournamentCommandController {

    private final OrganizeTournamentCommandService service;

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/create")
    public ResponseEntity<Void> createNewTournament(
            @RequestPart("bannerImage") MultipartFile bannerImage,
            @RequestPart("tournamentDetails") CreateNewTournamentRequest request,
            Authentication authentication) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return service.createTournament(request, userDetails.getUserId(), bannerImage);
    }

    @PatchMapping("/{tournamentId}/tournament-detail")
    public ResponseEntity<Void> updateTournamentBaseDetail(
            Authentication authentication,
            @PathVariable Long tournamentId,
            @Valid @RequestBody TournamentBaseDetails baseDetails) {
        return service.updateTournamentBaseDetails(authentication, tournamentId, baseDetails);
    }

    @PatchMapping("/{tournamentId}/banner")
    public ResponseEntity<Void> updateTournamentBanner(
            Authentication authentication,
            @PathVariable Long tournamentId,
            @RequestPart MultipartFile bannerImage) {

        return service.updateTournamentBanner(authentication, tournamentId, bannerImage);
    }
}
