package com.force.pulse.scoreBoard.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.scoreBoard.dto.MatchEventRequest;
import com.force.pulse.scoreBoard.dto.MatchEventResponse;
import com.force.pulse.scoreBoard.dto.ScoreboardResponse;
import com.force.pulse.scoreBoard.service.ScoreEventPublisherService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Everyone can read the score. The service checks that the user may change it. */
@RestController
@RequestMapping("/matches/{matchId}")
@RequiredArgsConstructor
public class MatchEventController {

    private final ScoreEventPublisherService service;

    @PostMapping("/events")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ScoreboardResponse> publishEvent(@PathVariable Long matchId,
            @Valid @RequestBody MatchEventRequest request) {
        return ResponseEntity.status(201).body(service.publishEvent(matchId, request));
    }

    /** Corrects an event, during the match or once it's opened again. The body's sequenceNumber isn't used. */
    @PutMapping("/events/{sequenceNumber}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ScoreboardResponse> updateEvent(@PathVariable Long matchId,
            @PathVariable Long sequenceNumber, @Valid @RequestBody MatchEventRequest request) {
        return ResponseEntity.ok(service.updateEvent(matchId, sequenceNumber, request));
    }

    /** Removes any event. The start or end of a period has to be the last one. */
    @DeleteMapping("/events/{sequenceNumber}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ScoreboardResponse> deleteEvent(@PathVariable Long matchId,
            @PathVariable Long sequenceNumber) {
        return ResponseEntity.ok(service.deleteEvent(matchId, sequenceNumber));
    }

    @GetMapping("/events")
    public ResponseEntity<List<MatchEventResponse>> listEvents(@PathVariable Long matchId) {
        return ResponseEntity.ok(service.listEvents(matchId));
    }

    @GetMapping("/score")
    public ResponseEntity<ScoreboardResponse> getScore(@PathVariable Long matchId) {
        return ResponseEntity.ok(service.getScore(matchId));
    }
}
