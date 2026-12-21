package com.force.pulse.tournaments.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournaments.dto.TournamentDetailsResponse;
import com.force.pulse.tournaments.service.GeneralTournamentQueryService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping(ApiRoutes.TOURNAMENTS)
@RequiredArgsConstructor
public class GeneralTournamentQueryController {

    private final GeneralTournamentQueryService service;

    @GetMapping
    public ResponseEntity<List<TournamentDetailsResponse>> listTournaments() {
        return service.getAllLiveTournaments();
    }
}
