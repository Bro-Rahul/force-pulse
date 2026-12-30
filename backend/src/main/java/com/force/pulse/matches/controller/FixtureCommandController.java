package com.force.pulse.matches.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.matches.dto.FixtureRequest;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.SaveFixturesRequest;
import com.force.pulse.matches.service.FixtureCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** The service checks that the user may manage the tournament. */
@RestController
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class FixtureCommandController {

    private static final String FIXTURES = ApiRoutes.ORGANISER_TOURNAMENT + "/{slug}/fixtures";

    private final FixtureCommandService service;

    /** Saves the league or knockout the frontend drew, in place of the one saved before. */
    @PutMapping(FIXTURES)
    public ResponseEntity<List<FixtureResponse>> saveFixtures(@PathVariable String slug,
            @Valid @RequestBody SaveFixturesRequest request) {
        return ResponseEntity.ok(service.saveFixtures(slug, request));
    }

    @PostMapping(FIXTURES)
    public ResponseEntity<FixtureResponse> createFixture(@PathVariable String slug,
            @Valid @RequestBody FixtureRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createFixture(slug, request));
    }

    @PatchMapping(FIXTURES + "/{fixtureId}")
    public ResponseEntity<Void> renameFixture(@PathVariable String slug, @PathVariable Long fixtureId,
            @Valid @RequestBody FixtureRequest request) {
        service.renameFixture(slug, fixtureId, request);
        return ResponseEntity.noContent().build();
    }

    /** Deletes its matches too. */
    @DeleteMapping(FIXTURES + "/{fixtureId}")
    public ResponseEntity<Void> deleteFixture(@PathVariable String slug, @PathVariable Long fixtureId) {
        service.deleteFixture(slug, fixtureId);
        return ResponseEntity.noContent().build();
    }
}
