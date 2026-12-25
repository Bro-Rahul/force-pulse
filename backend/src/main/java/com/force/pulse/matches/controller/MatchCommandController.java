package com.force.pulse.matches.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.matches.dto.FixtureRequest;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.MatchRequest;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.dto.MatchStatusRequest;
import com.force.pulse.matches.service.MatchCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** The service checks that the user may manage or score the tournament. */
@RestController
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class MatchCommandController {

    private static final String FIXTURES = ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/fixtures";
    private static final String MATCH = "/matches/{matchId}";

    private final MatchCommandService service;

    @PostMapping(FIXTURES)
    public ResponseEntity<FixtureResponse> createFixture(@PathVariable String slug,
            @Valid @RequestBody FixtureRequest request) {
        return service.createFixture(slug, request);
    }

    @PatchMapping(FIXTURES + "/{fixtureId}")
    public ResponseEntity<Void> renameFixture(@PathVariable String slug, @PathVariable Long fixtureId,
            @Valid @RequestBody FixtureRequest request) {
        return service.renameFixture(slug, fixtureId, request);
    }

    /** Deletes its matches too. */
    @DeleteMapping(FIXTURES + "/{fixtureId}")
    public ResponseEntity<Void> deleteFixture(@PathVariable String slug, @PathVariable Long fixtureId) {
        return service.deleteFixture(slug, fixtureId);
    }

    @PostMapping(FIXTURES + "/{fixtureId}/matches")
    public ResponseEntity<MatchResponse> createMatch(@PathVariable String slug, @PathVariable Long fixtureId,
            @Valid @RequestBody MatchRequest request) {
        return service.createMatch(slug, fixtureId, request);
    }

    /** Send every field. */
    @PatchMapping(MATCH)
    public ResponseEntity<MatchResponse> updateMatch(@PathVariable Long matchId,
            @Valid @RequestBody MatchRequest request) {
        return service.updateMatch(matchId, request);
    }

    /** Completing a match needs its result. Send COMPLETED again to correct it. */
    @PatchMapping(MATCH + "/status")
    public ResponseEntity<MatchResponse> updateStatus(@PathVariable Long matchId,
            @Valid @RequestBody MatchStatusRequest request) {
        return service.updateStatus(matchId, request);
    }

    @DeleteMapping(MATCH)
    public ResponseEntity<Void> deleteMatch(@PathVariable Long matchId) {
        return service.deleteMatch(matchId);
    }
}
