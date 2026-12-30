package com.force.pulse.matches.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.matches.dto.MatchRequest;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.dto.MatchStatusRequest;
import com.force.pulse.matches.dto.MatchTimeRequest;
import com.force.pulse.matches.service.MatchCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** The service checks that the user may manage or score the tournament. */
@RestController
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class MatchCommandController {

    private static final String FIXTURE_MATCHES = ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/fixtures/{fixtureId}/matches";
    private static final String MATCH = "/matches/{matchId}";

    private final MatchCommandService service;

    @PostMapping(FIXTURE_MATCHES)
    public ResponseEntity<MatchResponse> createMatch(@PathVariable String slug, @PathVariable Long fixtureId,
            @Valid @RequestBody MatchRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createMatch(slug, fixtureId, request));
    }

    /** Send every field. */
    @PatchMapping(MATCH)
    public ResponseEntity<MatchResponse> updateMatch(@PathVariable Long matchId,
            @Valid @RequestBody MatchRequest request) {
        return ResponseEntity.ok(service.updateMatch(matchId, request));
    }

    /** Only for the teams to know; a match can start at any time. */
    @PatchMapping(MATCH + "/time")
    public ResponseEntity<MatchResponse> updateTime(@PathVariable Long matchId,
            @RequestBody MatchTimeRequest request) {
        return ResponseEntity.ok(service.updateTime(matchId, request));
    }

    /** Completing a match needs its result. Send COMPLETED again to correct it. */
    @PatchMapping(MATCH + "/status")
    public ResponseEntity<MatchResponse> updateStatus(@PathVariable Long matchId,
            @Valid @RequestBody MatchStatusRequest request) {
        return ResponseEntity.ok(service.updateStatus(matchId, request));
    }

    @DeleteMapping(MATCH)
    public ResponseEntity<Void> deleteMatch(@PathVariable Long matchId) {
        service.deleteMatch(matchId);
        return ResponseEntity.noContent().build();
    }
}
