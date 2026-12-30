package com.force.pulse.live.service;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.live.dto.LiveMessage;
import com.force.pulse.live.model.MatchEvent;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.scoreBoard.dto.MatchEventResponse;
import com.force.pulse.scoreBoard.repository.MatchEventRepo;

import lombok.RequiredArgsConstructor;

/**
 * Saves what the scorer did, and hands it to MatchEventDispatcher, which sends
 * it to the viewers once the transaction is committed. The caller has locked the
 * match, checked the event and set the match's new score.
 */
@Component
@RequiredArgsConstructor
@Transactional(propagation = Propagation.MANDATORY)
public class MatchEventPublisher {

    private final MatchEventRepo eventRepo;
    private final MatchMapper matchMapper;
    private final ApplicationEventPublisher dispatcher;

    /** A new event, or a corrected one. */
    public void publish(TournamentMatch match, MatchEvent event) {
        MatchEvent saved = eventRepo.save(event);
        dispatcher.publishEvent(LiveMessage.event(matchMapper.toResponse(match), MatchEventResponse.of(saved)));
    }

    /** Takes an event back. */
    public void undo(TournamentMatch match, MatchEvent event) {
        eventRepo.delete(event);
        dispatcher.publishEvent(LiveMessage.undo(matchMapper.toResponse(match), event.getSequenceNumber()));
    }
}
