package com.force.pulse.live.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.force.pulse.live.dto.LiveMessage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Broadcasts every saved change to the match's viewers: it goes into the
 * match's Redis stream, and all servers are told at once. Each server's
 * LiveMatchHub then sends it to its own viewers by SSE.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MatchEventDispatcher {

    /**
     * Tells every server that a match has a new record. The message is the match's
     * id.
     */
    static final String CHANNEL = "pulse:live-matches";

    private final LiveMatchStream stream;
    private final StringRedisTemplate redis;

    /**
     * Runs once the change is saved, so viewers never see one that was rolled back.
     * A problem with Redis never stops the scorer.
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    void dispatch(LiveMessage message) {
        Long matchId = message.match().id();
        try {
            stream.add(matchId, message);
            redis.convertAndSend(CHANNEL, matchId.toString());
        } catch (RuntimeException e) {
            stream.markIncomplete(matchId);
            log.warn("Match {} was saved, but its viewers weren't told", matchId, e);
        }
    }
}
