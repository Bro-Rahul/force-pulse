package com.force.pulse.live.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.force.pulse.live.service.LiveMatchHub;

import lombok.RequiredArgsConstructor;

/** Open to everyone. */
@RestController
@RequiredArgsConstructor
public class LiveMatchController {

    private static final String RECORD_ID = "\\d{1,19}-\\d{1,19}";

    private final LiveMatchHub hub;

    /**
     * Everything that happened in the match so far, then each event, undo and
     * status change as it's saved.
     */
    @GetMapping(path = "/matches/{matchId}/live", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter watch(@PathVariable Long matchId,
            @RequestHeader(name = "Last-Event-ID", required = false) String lastId) {
        return hub.open(matchId, lastId != null && lastId.matches(RECORD_ID) ? lastId : null);
    }
}
