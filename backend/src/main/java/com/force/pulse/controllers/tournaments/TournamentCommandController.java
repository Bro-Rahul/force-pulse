package com.force.pulse.controllers.tournaments;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.tournaments.CreateNewTournamentRequest;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.services.tournament.TournamentCommandService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

@RestController
@RequestMapping("/tournaments")
@RequiredArgsConstructor
public class TournamentCommandController {

    private final TournamentCommandService service;

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/create")
    public ResponseEntity<Void> createNewTournament(
            @RequestPart("bannerImage") MultipartFile bannerImage,
            @RequestPart("tournamentDetails") CreateNewTournamentRequest request,
            Authentication authentication) {

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return service.createTournament(request, userDetails.getUserId(), bannerImage);
    }

    @PatchMapping("/banner/{tournamentId}")
    public ResponseEntity<Void> updateTournamentBanner(
            Authentication authentication,
            @PathVariable Long tournamentId,
            @RequestPart MultipartFile bannerImage) {

        return service.updateTournamentBanner(authentication, tournamentId, bannerImage);
    }
}
