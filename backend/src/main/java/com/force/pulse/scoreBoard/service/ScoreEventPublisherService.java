package com.force.pulse.scoreBoard.service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.live.service.MatchEventPublisher;
import com.force.pulse.live.model.MatchEvent;
import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.scoreBoard.constants.MatchLifecycleEvent;
import com.force.pulse.scoreBoard.dto.MatchEventRequest;
import com.force.pulse.scoreBoard.dto.MatchEventResponse;
import com.force.pulse.scoreBoard.dto.ScoreboardResponse;
import com.force.pulse.scoreBoard.repository.MatchEventRepo;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;

/**
 * Checks a match's events with its sport's consumer and works out the
 * scoreboard. MatchEventPublisher then saves them and tells the viewers. It locks
 * only the match, so scorers on other pitches don't wait for each other.
 */
@Service
public class ScoreEventPublisherService {

    private final Map<AvailableSports, SportEventConsumer> consumers;
    private final MatchRepo matchRepo;
    private final MatchEventRepo eventRepo;
    private final TournamentPermissionManager permissions;
    private final MatchEventPublisher publisher;

    public ScoreEventPublisherService(List<SportEventConsumer> consumers, MatchRepo matchRepo,
            MatchEventRepo eventRepo, TournamentPermissionManager permissions,
            MatchEventPublisher publisher) {
        this.consumers = consumers.stream().collect(Collectors.toMap(SportEventConsumer::sport, Function.identity()));
        this.matchRepo = matchRepo;
        this.eventRepo = eventRepo;
        this.permissions = permissions;
        this.publisher = publisher;
    }

    @Transactional
    public ScoreboardResponse publishEvent(Long matchId, MatchEventRequest request) {
        TournamentMatch match = scorableMatch(matchId);
        checkLive(match);
        List<MatchEvent> events = eventRepo.findByMatch_IdOrderBySequenceNumber(matchId);
        if (request.sequenceNumber() != nextSequence(events))
            throw outOfDate();
        SportEventConsumer consumer = consumerFor(match);
        checkRequest(match, consumer, request);

        MatchEvent event = new MatchEvent();
        event.setMatch(match);
        event.setSequenceNumber(request.sequenceNumber());
        event.setOccurredAt(request.occurredAt());
        fill(event, request);
        consumer.validate(match, events, event);
        events.add(event);
        match.setScore(consumer.calculate(match, events));
        publisher.publish(match, event);
        return toResponse(match, events);
    }

    /**
     * Corrects an event. It keeps its place in the match and when it was recorded.
     */
    @Transactional
    public ScoreboardResponse updateEvent(Long matchId, Long sequenceNumber,
            MatchEventRequest request) {
        TournamentMatch match = scorableMatch(matchId);
        checkLive(match);
        List<MatchEvent> events = eventRepo.findByMatch_IdOrderBySequenceNumber(matchId);
        int index = indexOf(events, sequenceNumber);
        MatchEvent event = events.get(index);
        if (isLifecycle(event.getEventType()) || isLifecycle(request.eventType()))
            throw new TournamentRulesViolationException(
                    "The start or end of a period can't be edited. Undo it instead");
        SportEventConsumer consumer = consumerFor(match);
        checkRequest(match, consumer, request);

        fill(event, request);
        consumer.validate(match, events.subList(0, index), event);
        checkPeriodsAfter(match, consumer, events, index + 1);
        match.setScore(consumer.calculate(match, events));
        publisher.publish(match, event);
        return toResponse(match, events);
    }

    /**
     * Removes any event, except that the start or end of a period has to be the
     * last one.
     */
    @Transactional
    public ScoreboardResponse deleteEvent(Long matchId, Long sequenceNumber) {
        TournamentMatch match = scorableMatch(matchId);
        // An abandoned match can only be scheduled again without events.
        if (match.getStatus() != MatchStatus.LIVE && match.getStatus() != MatchStatus.CANCELLED)
            throw new TournamentRulesViolationException("Make the match live again before changing its score");
        List<MatchEvent> events = eventRepo.findByMatch_IdOrderBySequenceNumber(matchId);
        int index = indexOf(events, sequenceNumber);
        if (isLifecycle(events.get(index).getEventType()) && index < events.size() - 1)
            throw new TournamentRulesViolationException(
                    "Undo everything after it first, to take back the start or end of a period");
        SportEventConsumer consumer = consumerFor(match);
        MatchEvent removed = events.remove(index);
        checkPeriodsAfter(match, consumer, events, index);
        match.setScore(events.isEmpty() ? null : consumer.calculate(match, events));
        publisher.undo(match, removed);
        return toResponse(match, events);
    }

    @Transactional(readOnly = true)
    public ScoreboardResponse getScore(Long matchId) {
        TournamentMatch match = visibleMatch(matchId);
        return toResponse(match, eventRepo.findByMatch_IdOrderBySequenceNumber(matchId));
    }

    /** Oldest first. */
    @Transactional(readOnly = true)
    public List<MatchEventResponse> listEvents(Long matchId) {
        visibleMatch(matchId);
        return eventRepo.findByMatch_IdOrderBySequenceNumber(matchId).stream()
                .map(MatchEventResponse::of).toList();
    }

    private TournamentMatch scorableMatch(Long matchId) {
        TournamentMatch match = matchRepo.findByIdForUpdate(matchId).orElseThrow(MatchNotFoundException::new);
        Tournaments tournament = match.getTournament();
        if (!permissions.hasPermission(tournament, TournamentPermission.SCORER)
                && !permissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a scorer or tournament manager can score a match");
        if (tournament.isFinished() || tournament.getTournamentStatus() == TournamentStatus.DELETED)
            throw new TournamentRulesViolationException("This tournament has finished, so its scores can't be changed");
        return match;
    }

    private TournamentMatch visibleMatch(Long matchId) {
        return matchRepo.findById(matchId)
                .filter(match -> match.getTournament().getTournamentStatus() != TournamentStatus.DELETED)
                .orElseThrow(MatchNotFoundException::new);
    }

    private SportEventConsumer consumerFor(TournamentMatch match) {
        AvailableSports sport = match.getTournament().getSport();
        SportEventConsumer consumer = consumers.get(sport);
        if (consumer == null)
            throw new TournamentRulesViolationException(
                    "Live scoring isn't available for " + sport.name().toLowerCase() + " yet");
        return consumer;
    }

    private void checkNamespace(AvailableSports sport, String eventType) {
        if (!eventType.startsWith(sport + ".") && !isLifecycle(eventType))
            throw new TournamentRulesViolationException(
                    "This is a " + sport.name().toLowerCase() + " match, so it can't have " + eventType);
    }

    private void checkLive(TournamentMatch match) {
        if (match.getStatus() != MatchStatus.LIVE)
            throw new TournamentRulesViolationException("Only a live match can be scored");
    }

    private void checkRequest(TournamentMatch match, SportEventConsumer consumer, MatchEventRequest request) {
        checkNamespace(consumer.sport(), request.eventType());
        if (request.teamId() != null && !request.teamId().equals(match.getTeamA().getId())
                && !request.teamId().equals(match.getTeamB().getId()))
            throw new TournamentRulesViolationException("This team isn't playing in this match");
    }

    /**
     * Periods may depend on the score before them, e.g. extra time needs a level
     * one. from is the first to check.
     */
    private void checkPeriodsAfter(TournamentMatch match, SportEventConsumer consumer, List<MatchEvent> events,
            int from) {
        for (int i = from; i < events.size(); i++) {
            if (!isLifecycle(events.get(i).getEventType()))
                continue;
            try {
                consumer.validate(match, events.subList(0, i), events.get(i));
            } catch (TournamentRulesViolationException e) {
                throw new TournamentRulesViolationException(
                        "A later period was only played because of this score. Undo that period first");
            }
        }
    }

    private int indexOf(List<MatchEvent> events, Long sequenceNumber) {
        for (int i = 0; i < events.size(); i++)
            if (events.get(i).getSequenceNumber().equals(sequenceNumber))
                return i;
        throw outOfDate();
    }

    private boolean isLifecycle(String eventType) {
        return eventType.startsWith(MatchLifecycleEvent.NAMESPACE + ".");
    }

    private void fill(MatchEvent event, MatchEventRequest request) {
        event.setEventType(request.eventType());
        event.setTeamId(request.teamId());
        event.setActorId(request.actorId());
        event.setRelatedActorId(request.relatedActorId());
        event.setMeta(request.meta());
    }

    private ScoreboardResponse toResponse(TournamentMatch match, List<MatchEvent> events) {
        return new ScoreboardResponse(match.getId(), match.getStatus(), match.getScore(), nextSequence(events));
    }

    private long nextSequence(List<MatchEvent> events) {
        return events.isEmpty() ? 1 : events.getLast().getSequenceNumber() + 1;
    }

    private TournamentRulesViolationException outOfDate() {
        return new TournamentRulesViolationException("The score has changed since. Refresh it and try again");
    }
}
