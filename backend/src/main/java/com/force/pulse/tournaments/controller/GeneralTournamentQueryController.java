package com.force.pulse.tournaments.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicDetail;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.service.GeneralTournamentQueryService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping(ApiRoutes.TOURNAMENTS)
@RequiredArgsConstructor
public class GeneralTournamentQueryController {

    private final GeneralTournamentQueryService service;

    /** Upcoming (DRAFT), live and finished (COMPLETED) tournaments. */
    @GetMapping
    public ResponseEntity<List<TournamentDetailsResponse>> listTournaments() {
        return ResponseEntity.ok(service.listPublicTournaments());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<TournamentPublicDetail> getTournamentDetail(@PathVariable String slug) {
        return ResponseEntity.ok(service.getPublicTournament(slug));
    }

}
