package com.force.pulse.auctions.controller;

import com.force.pulse.auctions.service.OverlayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/** Open to anyone who has the link, because streaming software can't sign in. */
@RestController
@RequestMapping("/auction-overlays")
@RequiredArgsConstructor
public class OverlayController {

    private final OverlayService service;

    @GetMapping(path = "/{token}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@PathVariable String token) {
        return service.open(token);
    }
}
