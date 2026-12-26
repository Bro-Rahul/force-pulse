package com.force.pulse.tournamentTeam.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.tournamentTeam.dto.fixture.GenerateTournamentFixtureRequet;
import com.force.pulse.tournamentTeam.service.fixture.FixtureCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** The service checks that the user may manage the tournament. */
@RestController
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class FixtureCommandController {

    private final FixtureCommandService service;

    /** Shows the fixtures that would be generated. Nothing is saved. */
    @PostMapping(ApiRoutes.ORGANISER_TOURNAMENT + "/fixtures/preview")
    public ResponseEntity<List<FixtureResponse>> previewFixtures(
            @Valid @RequestBody GenerateTournamentFixtureRequet request) {
        return service.previewFixtures(request);
    }
}
