package com.force.pulse.scoreBoard.live;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.connection.stream.ReadOffset;
import org.springframework.data.redis.connection.stream.StreamOffset;
import org.springframework.data.redis.core.RedisOperations;
import org.springframework.data.redis.core.SessionCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.scoreBoard.dto.MatchEventResponse;
import com.force.pulse.scoreBoard.repository.MatchEventRepo;
import com.force.pulse.tournaments.model.TournamentStatus;

import lombok.extern.slf4j.Slf4j;
import tools.jackson.databind.ObjectMapper;

/**
 * Each match's live records, in a Redis stream. The database stays the source of truth: a stream that is missing, or
 * that missed a record while Redis was away, is made again from it. So is every stream whose match changes status, e.g.
 * when a finished match is opened again for corrections and when it is finished after them.
 */
@Slf4j
@Component
public class LiveMatchStream {

    /** Tells every server that a match has a new record. The message is the match's id. */
    static final String CHANNEL = "pulse:live-matches";
    private static final String BEGINNING = "0-0";
    private static final String FIELD = "data";
    private static final Duration KEPT_FOR = Duration.ofDays(2);

    /** id is Redis's own, which grows with every record. */
    record Entry(String id, String json) {
    }

    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;
    private final MatchRepo matchRepo;
    private final MatchEventRepo eventRepo;
    private final MatchMapper matchMapper;
    private final TransactionTemplate transaction;
    /** Matches with a record that couldn't be added. */
    private final Set<Long> incomplete = ConcurrentHashMap.newKeySet();

    LiveMatchStream(StringRedisTemplate redis, ObjectMapper objectMapper, MatchRepo matchRepo,
            MatchEventRepo eventRepo, MatchMapper matchMapper, PlatformTransactionManager transactionManager) {
        this.redis = redis;
        this.objectMapper = objectMapper;
        this.matchRepo = matchRepo;
        this.eventRepo = eventRepo;
        this.matchMapper = matchMapper;
        this.transaction = new TransactionTemplate(transactionManager);
        // Also used right after a commit, when the finished transaction is still around.
        this.transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    /** Runs once the change is saved. A problem with Redis never stops the scorer. */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    void publish(LiveMessage message) {
        Long matchId = message.match().id();
        try {
            if (message.type() == LiveMessage.Type.STATUS)
                rebuild(matchId, true);
            else if (isComplete(matchId))
                append(matchId, message);
            else
                rebuild(matchId, false);
            redis.convertAndSend(CHANNEL, matchId.toString());
        } catch (RuntimeException e) {
            incomplete.add(matchId);
            log.warn("Match {} was saved, but its live stream wasn't updated", matchId, e);
        }
    }

    /** Makes sure the stream can be read from the beginning. Throws MatchNotFoundException for an unknown match. */
    void prepare(Long matchId) {
        if (!isComplete(matchId))
            rebuild(matchId, false);
    }

    /** Records after this id, oldest first; all of them without one. */
    List<Entry> readAfter(Long matchId, String id) {
        var records = redis.<String, String>opsForStream()
                .read(StreamOffset.create(key(matchId), ReadOffset.from(id == null ? BEGINNING : id)));
        return records == null ? List.of()
                : records.stream().map(record -> new Entry(record.getId().getValue(), record.getValue().get(FIELD)))
                        .toList();
    }

    void append(Long matchId, LiveMessage message) {
        redis.opsForStream().add(key(matchId), toRecord(message));
        redis.expire(key(matchId), KEPT_FOR);
    }

    private boolean isComplete(Long matchId) {
        return !incomplete.contains(matchId) && redis.hasKey(key(matchId));
    }

    /**
     * Replaces the stream with what the database has now. The match stays locked meanwhile, so no event can be saved in
     * between and go missing. Without force, it's left alone if another viewer has just done it.
     */
    private void rebuild(Long matchId, boolean force) {
        transaction.executeWithoutResult(status -> {
            TournamentMatch match = matchRepo.findByIdForUpdate(matchId)
                    .filter(found -> found.getTournament().getTournamentStatus() != TournamentStatus.DELETED)
                    .orElseThrow(MatchNotFoundException::new);
            if (!force && isComplete(matchId))
                return;
            LiveMessage reset = LiveMessage.reset(matchMapper.toResponse(match));
            List<LiveMessage> events = eventRepo.findByMatch_IdOrderBySequenceNumber(matchId).stream()
                    .map(MatchEventResponse::of).map(LiveMessage::stored).toList();
            replace(matchId, reset, events);
            incomplete.remove(matchId);
        });
    }

    /** All at once, so nobody reads half a stream. */
    private void replace(Long matchId, LiveMessage reset, List<LiveMessage> events) {
        redis.execute(new SessionCallback<List<Object>>() {
            @Override
            @SuppressWarnings("unchecked")
            public <K, V> List<Object> execute(RedisOperations<K, V> operations) throws DataAccessException {
                var session = (RedisOperations<String, String>) operations;
                session.multi();
                session.delete(key(matchId));
                session.opsForStream().add(key(matchId), toRecord(reset));
                events.forEach(event -> session.opsForStream().add(key(matchId), toRecord(event)));
                session.expire(key(matchId), KEPT_FOR);
                return session.exec();
            }
        });
    }

    private Map<String, String> toRecord(LiveMessage message) {
        return Map.of(FIELD, objectMapper.writeValueAsString(message));
    }

    static String key(Long matchId) {
        return "pulse:match:" + matchId + ":live";
    }
}
