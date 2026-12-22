package com.force.pulse.auctions.service;

import com.force.pulse.auctions.dto.OverlayResponse;
import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/** Open overlays, which get every change as a server-sent event. */
@Component
public class OverlayHub {

    private static final int MAX_VIEWERS = 200;
    /** Browsers reconnect by themselves when this runs out. */
    private static final long TIMEOUT_MS = TimeUnit.HOURS.toMillis(1);

    private final Map<Long, List<SseEmitter>> viewers = new ConcurrentHashMap<>();
    /** One thread, so changes arrive in order and a slow viewer never holds up the host. */
    private final ScheduledExecutorService sender = Executors
            .newSingleThreadScheduledExecutor(Thread.ofPlatform().daemon().name("overlay-sender").factory());

    public OverlayHub() {
        // Keeps connections open through proxies, and finds the ones that have gone.
        sender.scheduleWithFixedDelay(
                () -> viewers.keySet().forEach(id -> sendAll(id, SseEmitter.event().comment("ping"))), 20, 20,
                TimeUnit.SECONDS);
    }

    public SseEmitter open(Long auctionId, OverlayResponse state) {
        List<SseEmitter> open = viewers.computeIfAbsent(auctionId, id -> new CopyOnWriteArrayList<>());
        if (open.size() >= MAX_VIEWERS)
            throw new IllegalArgumentException("Too many overlays are open for this auction");
        SseEmitter emitter = new SseEmitter(TIMEOUT_MS);
        emitter.onCompletion(() -> open.remove(emitter));
        emitter.onTimeout(emitter::complete);
        emitter.onError(error -> open.remove(emitter));
        open.add(emitter);
        sender.execute(() -> sendTo(open, emitter, message(state)));
        return emitter;
    }

    void send(Long auctionId, OverlayResponse state) {
        sender.execute(() -> sendAll(auctionId, message(state)));
    }

    /** Disconnects everyone, e.g. when the link is replaced. */
    void close(Long auctionId) {
        List<SseEmitter> open = viewers.remove(auctionId);
        if (open != null)
            open.forEach(SseEmitter::complete);
    }

    @PreDestroy
    void shutDown() {
        sender.shutdownNow();
        List.copyOf(viewers.keySet()).forEach(this::close);
    }

    private static SseEmitter.SseEventBuilder message(OverlayResponse state) {
        return SseEmitter.event().data(state, MediaType.APPLICATION_JSON);
    }

    private void sendAll(Long auctionId, SseEmitter.SseEventBuilder event) {
        List<SseEmitter> open = viewers.getOrDefault(auctionId, List.of());
        // An event can only be built once, so every viewer gets the same finished parts.
        var parts = event.build();
        for (SseEmitter emitter : open) {
            try {
                emitter.send(parts);
            } catch (IOException | IllegalStateException e) {
                open.remove(emitter);
            }
        }
    }

    private void sendTo(List<SseEmitter> open, SseEmitter emitter, SseEmitter.SseEventBuilder event) {
        try {
            emitter.send(event);
        } catch (IOException | IllegalStateException e) {
            open.remove(emitter);
        }
    }
}
