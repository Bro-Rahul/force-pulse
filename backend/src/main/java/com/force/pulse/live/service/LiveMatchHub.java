package com.force.pulse.live.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.force.pulse.live.service.LiveMatchStream.Entry;

import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;

/**
 * Everyone watching a match. Each viewer reads the match's stream at their own
 * pace, so a slow phone holds up nobody
 * else, and someone who joins late first gets everything so far.
 */
@Slf4j
@Component
public class LiveMatchHub {

    /** Names can be in any script. */
    private static final MediaType UTF_8_TEXT = new MediaType(MediaType.TEXT_PLAIN, StandardCharsets.UTF_8);
    private static final int MAX_VIEWERS = 1000;
    /**
     * Browsers reconnect by themselves when this runs out, and go on from where
     * they were.
     */
    private static final long TIMEOUT_MS = TimeUnit.HOURS.toMillis(1);
    /**
     * Keeps the connection open, finds viewers who left, and catches up if Redis's
     * notice got lost.
     */
    private static final long PING_SECONDS = 15;

    private final LiveMatchStream stream;
    private final RedisMessageListenerContainer notices;
    private final Map<Long, Set<Viewer>> viewers = new ConcurrentHashMap<>();

    LiveMatchHub(LiveMatchStream stream, RedisConnectionFactory connectionFactory) throws Exception {
        this.stream = stream;
        // Not a bean, because that would stop the app from starting while Redis is
        // away.
        notices = new RedisMessageListenerContainer();
        notices.setConnectionFactory(connectionFactory);
        notices.addMessageListener((message, pattern) -> wake(Long.valueOf(new String(message.getBody()))),
                ChannelTopic.of(MatchEventDispatcher.CHANNEL));
        notices.afterPropertiesSet();
    }

    /**
     * lastId is the last record the browser got before it lost the connection, if
     * any.
     */
    public SseEmitter open(Long matchId, String lastId) {
        stream.prepare(matchId);
        listen();
        Set<Viewer> watching = viewers.computeIfAbsent(matchId, id -> ConcurrentHashMap.newKeySet());
        if (watching.size() >= MAX_VIEWERS)
            throw new IllegalArgumentException("Too many people are watching this match. Please try again later");
        Viewer viewer = new Viewer(matchId, lastId);
        watching.add(viewer);
        viewer.start();
        return viewer.emitter;
    }

    private synchronized void listen() {
        if (notices.isRunning())
            return;
        try {
            notices.start();
        } catch (RuntimeException e) {
            log.warn("Can't listen to Redis, so viewers get new events up to {} seconds late", PING_SECONDS, e);
        }
    }

    private void wake(Long matchId) {
        viewers.getOrDefault(matchId, Set.of()).forEach(viewer -> viewer.news.release());
    }

    @PreDestroy
    void shutDown() throws Exception {
        viewers.values().forEach(watching -> watching.forEach(Viewer::stop));
        notices.destroy();
    }

    private class Viewer {

        private final Long matchId;
        private final SseEmitter emitter = new SseEmitter(TIMEOUT_MS);
        private final Semaphore news = new Semaphore(0);
        private volatile boolean open = true;
        private String lastId;

        Viewer(Long matchId, String lastId) {
            this.matchId = matchId;
            this.lastId = lastId;
            emitter.onCompletion(this::leave);
            emitter.onTimeout(emitter::complete);
            emitter.onError(error -> leave());
        }

        void start() {
            Thread.ofVirtual().name("live-match-" + matchId).start(this::run);
        }

        void stop() {
            leave();
            emitter.complete();
        }

        private void leave() {
            open = false;
            viewers.getOrDefault(matchId, Set.of()).remove(this);
            news.release();
        }

        private void run() {
            try {
                while (open) {
                    List<Entry> entries = stream.readAfter(matchId, lastId);
                    if (!entries.isEmpty())
                        send(entries);
                    if (!news.tryAcquire(PING_SECONDS, TimeUnit.SECONDS))
                        emitter.send(SseEmitter.event().comment("ping"));
                    news.drainPermits();
                }
            } catch (IOException | IllegalStateException e) {
                leave();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                stop();
            } catch (RuntimeException e) {
                // Redis is away. The browser connects again, and goes on from its last record.
                log.warn("Stopped streaming match {} to a viewer", matchId, e);
                stop();
            }
        }

        /**
         * One message for all of them, so the score doesn't run through its history
         * when someone joins.
         */
        private void send(List<Entry> entries) throws IOException {
            String latest = entries.getLast().id();
            String json = entries.stream().map(Entry::json).collect(Collectors.joining(",", "[", "]"));
            emitter.send(SseEmitter.event().id(latest).data(json, UTF_8_TEXT));
            lastId = latest;
        }
    }
}
