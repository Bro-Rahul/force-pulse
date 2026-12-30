package com.force.pulse.scoreBoard.service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.live.model.MatchEvent;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.scoreBoard.constants.FootBallEvent;
import com.force.pulse.scoreBoard.constants.FootBallPeriod;
import com.force.pulse.scoreBoard.constants.GoalMethod;
import com.force.pulse.scoreBoard.constants.MatchLifecycleEvent;
import com.force.pulse.scoreBoard.dto.FootBallMeta;
import com.force.pulse.scoreBoard.model.FootBallScoreboard;
import com.force.pulse.scoreBoard.model.FootBallScoreboard.Side;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
public class FootBallEventConsumerService implements SportEventConsumer {

    private static final Map<String, FootBallEvent> EVENTS = Map.of(
            FootBallEvent.GOAL.eventType(), FootBallEvent.GOAL,
            FootBallEvent.YELLOW_CARD.eventType(), FootBallEvent.YELLOW_CARD,
            FootBallEvent.RED_CARD.eventType(), FootBallEvent.RED_CARD,
            FootBallEvent.SUBSTITUTION.eventType(), FootBallEvent.SUBSTITUTION,
            FootBallEvent.SHOOTOUT_KICK.eventType(), FootBallEvent.SHOOTOUT_KICK);
    private static final String SEGMENT_STARTED = MatchLifecycleEvent.SEGMENT_STARTED.eventType();
    private static final String SEGMENT_ENDED = MatchLifecycleEvent.SEGMENT_ENDED.eventType();

    private final TournamentTeamMemberRepo memberRepo;
    private final ObjectMapper objectMapper;
    private final Validator validator;

    @Override
    public AvailableSports sport() {
        return AvailableSports.FOOTBALL;
    }

    @Override
    public void validate(TournamentMatch match, List<MatchEvent> earlier, MatchEvent event) {
        FootBallScoreboard score = calculate(match, earlier);
        if (event.getEventType().equals(SEGMENT_STARTED)) {
            checkCanStart(match, score, meta(event, FootBallMeta.Segment.class).segmentType());
            return;
        }
        if (event.getEventType().equals(SEGMENT_ENDED)) {
            if (!score.inPlay() || meta(event, FootBallMeta.Segment.class).segmentType() != score.period())
                throw new TournamentRulesViolationException("This period isn't being played");
            return;
        }
        FootBallEvent type = EVENTS.get(event.getEventType());
        if (type == null)
            throw new IllegalArgumentException("Football has no event called " + event.getEventType());
        if (event.getTeamId() == null)
            throw new IllegalArgumentException("Choose the team");
        switch (type) {
            case GOAL -> checkGoal(match, score, event);
            case YELLOW_CARD, RED_CARD -> {
                checkTime(match, meta(event, FootBallMeta.Card.class).matchTime());
                if (event.getActorId() == null)
                    throw new IllegalArgumentException("Choose the player who got the card");
                checkPlaysFor(event.getTeamId(), event.getActorId());
            }
            case SUBSTITUTION -> {
                var substitution = meta(event, FootBallMeta.Substitution.class);
                checkTime(match, substitution.matchTime());
                if (substitution.playerOutId().equals(substitution.playerInId()))
                    throw new TournamentRulesViolationException("Choose two different players");
                checkPlaysFor(event.getTeamId(), substitution.playerOutId());
                checkPlaysFor(event.getTeamId(), substitution.playerInId());
            }
            case SHOOTOUT_KICK -> {
                meta(event, FootBallMeta.ShootoutKick.class);
                if (score.period() != FootBallPeriod.PENALTY_SHOOTOUT || !score.inPlay())
                    throw new TournamentRulesViolationException("Start the penalty shootout first");
                checkPlaysFor(event.getTeamId(), event.getActorId());
            }
        }
    }

    @Override
    public FootBallScoreboard calculate(TournamentMatch match, List<MatchEvent> events) {
        Tally teamA = new Tally();
        Tally teamB = new Tally();
        FootBallPeriod period = null;
        boolean inPlay = false;
        for (MatchEvent event : events) {
            if (event.getEventType().equals(SEGMENT_STARTED)) {
                period = meta(event, FootBallMeta.Segment.class).segmentType();
                inPlay = true;
                continue;
            }
            if (event.getEventType().equals(SEGMENT_ENDED)) {
                inPlay = false;
                continue;
            }
            Tally team = match.getTeamA().getId().equals(event.getTeamId()) ? teamA : teamB;
            switch (EVENTS.get(event.getEventType())) {
                case GOAL -> team.goals++;
                case YELLOW_CARD -> {
                    team.yellowCards++;
                    if (!team.booked.add(event.getActorId()))
                        team.sentOff.add(event.getActorId());
                }
                case RED_CARD -> team.sentOff.add(event.getActorId());
                case SHOOTOUT_KICK -> {
                    if (meta(event, FootBallMeta.ShootoutKick.class).scored())
                        team.shootoutGoals++;
                }
                case SUBSTITUTION -> {
                    // Only in the timeline.
                }
            }
        }
        return new FootBallScoreboard(teamA.toSide(), teamB.toSide(), period, inPlay);
    }

    /**
     * Periods can be skipped, e.g. a knockout may go straight from normal time to
     * penalties.
     */
    private void checkCanStart(TournamentMatch match, FootBallScoreboard score, FootBallPeriod next) {
        if (score.inPlay())
            throw new TournamentRulesViolationException("End the current period first");
        if (score.period() != null && next.compareTo(score.period()) <= 0)
            throw new TournamentRulesViolationException("This period has already been played");
        checkPeriod(match, next);
        if (next.isAfterNormalTime() && next != FootBallPeriod.EXTRA_TIME_SECOND_HALF && !score.isLevel())
            throw new TournamentRulesViolationException("Extra time and penalties are only for a level score");
    }

    private void checkGoal(TournamentMatch match, FootBallScoreboard score, MatchEvent event) {
        var goal = meta(event, FootBallMeta.Goal.class);
        checkTime(match, goal.matchTime());
        if (score.period() == FootBallPeriod.PENALTY_SHOOTOUT
                || goal.matchTime().period() == FootBallPeriod.PENALTY_SHOOTOUT)
            throw new TournamentRulesViolationException("Record a penalty in the shootout as a shootout kick");
        boolean ownGoal = goal.scoringMethod() == GoalMethod.OWN_GOAL;
        if (ownGoal && event.getRelatedActorId() != null)
            throw new TournamentRulesViolationException("An own goal has no assist");
        if (event.getActorId() != null && event.getActorId().equals(event.getRelatedActorId()))
            throw new TournamentRulesViolationException("A player can't assist their own goal");
        checkPlaysFor(ownGoal ? opponentOf(match, event.getTeamId()) : event.getTeamId(), event.getActorId());
        checkPlaysFor(event.getTeamId(), event.getRelatedActorId());
    }

    private void checkTime(TournamentMatch match, FootBallMeta.MatchTime time) {
        checkPeriod(match, time.period());
    }

    private void checkPeriod(TournamentMatch match, FootBallPeriod period) {
        if (period.isAfterNormalTime() && match.getFixture().getStage() != FixtureStage.KNOCKOUT)
            throw new TournamentRulesViolationException("Only a knockout match has extra time or penalties");
    }

    /** The player can be left out when the scorer doesn't know who it was. */
    private void checkPlaysFor(Long teamId, Long memberId) {
        if (memberId != null && !memberRepo.existsByIdAndTournamentTeam_Id(memberId, teamId))
            throw new TournamentRulesViolationException("This player isn't in the team's line-up");
    }

    private Long opponentOf(TournamentMatch match, Long teamId) {
        Long teamA = match.getTeamA().getId();
        return Objects.equals(teamA, teamId) ? match.getTeamB().getId() : teamA;
    }

    private <T> T meta(MatchEvent event, Class<T> type) {
        T meta;
        try {
            meta = objectMapper.convertValue(event.getMeta(), type);
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Invalid meta: " + e.getOriginalMessage());
        }
        Set<ConstraintViolation<T>> errors = validator.validate(meta);
        if (!errors.isEmpty())
            throw new ConstraintViolationException(errors);
        return meta;
    }

    private static class Tally {
        private int goals;
        private int shootoutGoals;
        private int yellowCards;
        private final Set<Long> booked = new HashSet<>();
        private final Set<Long> sentOff = new HashSet<>();

        private Side toSide() {
            return new Side(goals, shootoutGoals, yellowCards, sentOff.size());
        }
    }
}
