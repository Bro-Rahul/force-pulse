package com.force.pulse.scoreBoard.live;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;

import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.scoreBoard.live.LiveMatchStream.Entry;

/** Needs Redis. Uses a match id that can't exist, and removes its stream afterwards. */
@SpringBootTest
class LiveMatchStreamTests {

    private static final Long MATCH = -1L;

    @Autowired
    private LiveMatchStream stream;
    @Autowired
    private StringRedisTemplate redis;

    @AfterEach
    void cleanUp() {
        redis.delete(LiveMatchStream.key(MATCH));
    }

    @Test
    void readsEverythingOrGoesOnAfterARecord() {
        assertThat(stream.readAfter(MATCH, null)).isEmpty();
        for (long sequence = 1; sequence <= 3; sequence++)
            stream.append(MATCH, LiveMessage.undo(null, sequence));

        List<Entry> all = stream.readAfter(MATCH, null);
        assertThat(all).extracting(Entry::json).containsExactly(
                "{\"type\":\"UNDO\",\"undoneSequence\":1}",
                "{\"type\":\"UNDO\",\"undoneSequence\":2}",
                "{\"type\":\"UNDO\",\"undoneSequence\":3}");
        assertThat(stream.readAfter(MATCH, all.get(1).id())).containsExactly(all.get(2));
        assertThat(stream.readAfter(MATCH, all.get(2).id())).isEmpty();
        assertThat(redis.getExpire(LiveMatchStream.key(MATCH))).isPositive();
    }

    @Test
    void unknownMatchCantBeWatched() {
        assertThatThrownBy(() -> stream.prepare(MATCH)).isInstanceOf(MatchNotFoundException.class);
    }
}
