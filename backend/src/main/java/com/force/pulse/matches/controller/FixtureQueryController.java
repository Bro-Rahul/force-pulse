package com.force.pulse.matches.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.service.FixtureQueryService;

import lombok.RequiredArgsConstructor;

/** Open to everyone. */
@RestController
@RequiredArgsConstructor
public class FixtureQueryController {

    private final FixtureQueryService service;

    @GetMapping(ApiRoutes.TOURNAMENTS + "/{slug}/fixtures")
    public ResponseEntity<List<FixtureResponse>> listFixtures(@PathVariable String slug) {
        return ResponseEntity.ok(service.listFixtures(slug));
    }
}
