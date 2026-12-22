package com.force.pulse.tournaments.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.service.GeneralTournamentQueryService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping(ApiRoutes.TOURNAMENTS)
@RequiredArgsConstructor
public class GeneralTournamentQueryController {

    private final GeneralTournamentQueryService service;

    @GetMapping
    public ResponseEntity<List<TournamentDetailsResponse>> listTournaments(
            @AuthenticationPrincipal CustomUserDetails user) {
        return service.getAllLiveTournaments(user != null);
    }

    @GetMapping("/{slug}")
    public ResponseEntity<TournamentBaseDetails> getTournamentDetail(@PathVariable String slug,
            @AuthenticationPrincipal CustomUserDetails user) {
        return service.getLiveTournament(slug, user != null);
    }
}
