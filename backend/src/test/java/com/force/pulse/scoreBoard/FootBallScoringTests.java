package com.force.pulse.scoreBoard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.dto.MatchStatusRequest;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.service.MatchCommandService;
import com.force.pulse.matches.service.MatchQueryService;
import com.force.pulse.scoreBoard.constants.FootBallPeriod;
import com.force.pulse.scoreBoard.dto.MatchEventRequest;
import com.force.pulse.scoreBoard.dto.MatchEventResponse;
import com.force.pulse.scoreBoard.model.FootBallScoreboard;
import com.force.pulse.scoreBoard.service.ScoreEventPublisherService;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.SportFormates;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;

import jakarta.persistence.EntityManager;
import jakarta.validation.ConstraintViolationException;
import tools.jackson.databind.ObjectMapper;

/** Runs against the configured database. Everything is rolled back. */
@SpringBootTest
@Transactional
class FootBallScoringTests {

    @Autowired
    private ScoreEventPublisherService service;
    @Autowired
    private MatchCommandService matches;
    @Autowired
    private MatchQueryService queries;
    @Autowired
    private EntityManager entityManager;
    @Autowired
    private ObjectMapper objectMapper;
    @MockitoBean
    private TournamentPermissionManager permissions;

    private Long matchId;
    private Long teamA;
    private Long teamB;
    private Long playerA;
    private Long otherA;
    private Long playerB;
    private long next = 1;

    @BeforeEach
    void allowEverything() {
        when(permissions.hasPermission(any(), any())).thenReturn(true);
    }

    @Test
    void eventsMakeTheScoreAndTheResult() {
        create(AvailableSports.FOOTBALL, FixtureStage.LEAGUE);
        segment("STARTED", "FIRST_HALF");
        send("FOOTBALL.GOAL", teamA, playerA, otherA, goal("NORMAL"));
        send("FOOTBALL.GOAL", teamB, playerA, null, goal("OWN_GOAL"));
        send("FOOTBALL.GOAL", teamB, null, null, goal("PENALTY"));
        send("FOOTBALL.YELLOW_CARD", teamA, playerA, null, Map.of("matchTime", time("FIRST_HALF")));
        send("FOOTBALL.YELLOW_CARD", teamA, playerA, null, Map.of("matchTime", time("FIRST_HALF")));
        // Already sent off for the second yellow card, so this isn't another player.
        send("FOOTBALL.RED_CARD", teamA, playerA, null, Map.of("matchTime", time("FIRST_HALF")));
        send("FOOTBALL.SUBSTITUTION", teamA, null, null,
                Map.of("playerOutId", playerA, "playerInId", otherA, "matchTime", time("FIRST_HALF")));
        segment("ENDED", "FIRST_HALF");

        assertThat(score()).isEqualTo(new FootBallScoreboard(new FootBallScoreboard.Side(1, 0, 2, 1),
                new FootBallScoreboard.Side(2, 0, 0, 0), FootBallPeriod.FIRST_HALF, false));
        assertThat(service.listEvents(matchId).getBody()).extracting(MatchEventResponse::sequenceNumber)
                .containsExactly(1L, 2L, 3L, 4L, 5L, 6L, 7L, 8L, 9L);
        assertThat(objectMapper.readTree(objectMapper.writeValueAsString(match())).get("score").toString())
                .contains("\"sport\":\"FOOTBALL\"").doesNotContain("level");

        assertThat(status(MatchStatus.COMPLETED, null).result()).isEqualTo(MatchResult.TEAM_B_WON);
        assertRefused(() -> send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL")), "Only a live match");
        assertRefused(() -> service.deleteEvent(matchId, next - 1), "live again");
        // An organiser can still award it.
        assertThat(status(MatchStatus.COMPLETED, MatchResult.TEAM_A_WON).winnerId()).isEqualTo(teamA);
    }

    @Test
    void repeatsDontCountAndAnAbandonedMatchCanBeCleared() {
        create(AvailableSports.FOOTBALL, FixtureStage.LEAGUE);
        send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL"));
        next = 1;
        assertRefused(() -> send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL")), "changed since");
        next = 2;
        send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL"));
        assertRefused(() -> status(MatchStatus.SCHEDULED, null), "Undo its events");
        undo(2);
        assertRefused(() -> service.deleteEvent(matchId, 2L), "changed since");
        assertThat(score().teamA().goals()).isEqualTo(1);
        // An abandoned match can be cleared and scheduled again.
        status(MatchStatus.CANCELLED, null);
        undo(1);
        assertThat(score()).isNull();
        assertThat(status(MatchStatus.SCHEDULED, null).status()).isEqualTo(MatchStatus.SCHEDULED);
    }

    @Test
    void anyEventCanBeEditedOrDeletedWhileLive() {
        create(AvailableSports.FOOTBALL, FixtureStage.LEAGUE);
        segment("STARTED", "SECOND_HALF");
        send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL"));
        send("FOOTBALL.YELLOW_CARD", teamA, playerA, null, Map.of("matchTime", time("FIRST_HALF")));
        send("FOOTBALL.GOAL", teamA, otherA, null, goal("NORMAL"));
        segment("ENDED", "SECOND_HALF");
        status(MatchStatus.COMPLETED, null);
        assertRefused(() -> edit(2, "FOOTBALL.GOAL", teamB, playerB, goal("NORMAL")), "Only a live match");

        status(MatchStatus.LIVE, null);
        edit(2, "FOOTBALL.GOAL", teamB, playerB, goal("PENALTY"));
        assertThat(score().teamA().goals()).isEqualTo(1);
        assertThat(score().teamB().goals()).isEqualTo(1);
        edit(3, "FOOTBALL.RED_CARD", teamB, playerB, Map.of("matchTime", time("SECOND_HALF")));
        assertThat(score().teamA().yellowCards()).isZero();
        assertThat(score().teamB().redCards()).isEqualTo(1);
        undo(4);
        assertThat(service.listEvents(matchId).getBody()).extracting(MatchEventResponse::sequenceNumber)
                .containsExactly(1L, 2L, 3L, 5L);
        assertThat(service.getScore(matchId).getBody().nextSequenceNumber()).isEqualTo(6);

        assertRefused(() -> edit(2, "FOOTBALL.GOAL", teamA, playerB, goal("NORMAL")), "line-up");
        assertRefused(() -> edit(4, "FOOTBALL.GOAL", teamA, playerA, goal("NORMAL")), "changed since");
        assertRefused(() -> edit(1, "FOOTBALL.GOAL", teamA, playerA, goal("NORMAL")), "can't be edited");
        assertRefused(() -> service.deleteEvent(matchId, 1L), "Undo everything after it");
        assertThat(status(MatchStatus.COMPLETED, null).result()).isEqualTo(MatchResult.TEAM_B_WON);
    }

    @Test
    void shootoutDecidesALevelKnockout() {
        create(AvailableSports.FOOTBALL, FixtureStage.KNOCKOUT);
        segment("STARTED", "SECOND_HALF");
        send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL"));
        assertRefused(() -> segment("STARTED", "PENALTY_SHOOTOUT"), "End the current period");
        segment("ENDED", "SECOND_HALF");
        assertRefused(() -> segment("STARTED", "PENALTY_SHOOTOUT"), "level score");
        send("FOOTBALL.GOAL", teamB, playerB, null, goal("NORMAL"));
        assertRefused(() -> status(MatchStatus.COMPLETED, null), "needs a winner");
        assertRefused(() -> send("FOOTBALL.SHOOTOUT_KICK", teamB, playerB, null, Map.of("scored", true)), "Start");
        segment("STARTED", "PENALTY_SHOOTOUT");
        send("FOOTBALL.SHOOTOUT_KICK", teamA, playerA, null, Map.of("scored", false));
        send("FOOTBALL.SHOOTOUT_KICK", teamB, playerB, null, Map.of("scored", true));
        assertRefused(() -> send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL")), "shootout kick");
        // The shootout needed the 1-1, so its goals can change scorer but not disappear.
        assertRefused(() -> service.deleteEvent(matchId, 2L), "Undo that period first");
        assertRefused(() -> edit(2, "FOOTBALL.GOAL", teamB, playerB, goal("NORMAL")), "Undo that period first");
        edit(2, "FOOTBALL.GOAL", teamA, otherA, goal("NORMAL"));
        assertThat(status(MatchStatus.COMPLETED, null).winnerId()).isEqualTo(teamB);
    }

    @Test
    void refusesEventsThatDontFit() {
        create(AvailableSports.FOOTBALL, FixtureStage.LEAGUE);
        assertRefused(() -> send("CRICKET.WICKET", teamA, playerA, null, Map.of()), "can't have CRICKET.WICKET");
        assertRefused(() -> send("FOOTBALL.GOAL", teamA, playerB, null, goal("NORMAL")), "line-up");
        assertRefused(() -> send("FOOTBALL.GOAL", teamA, playerA, null, goal("OWN_GOAL")), "line-up");
        assertRefused(() -> send("FOOTBALL.GOAL", -1L, playerA, null, goal("NORMAL")), "isn't playing");
        assertRefused(() -> send("FOOTBALL.GOAL", teamA, playerA, playerA, goal("NORMAL")), "own goal");
        assertRefused(() -> segment("STARTED", "EXTRA_TIME_FIRST_HALF"), "Only a knockout");
        assertThatThrownBy(() -> send("FOOTBALL.OFFSIDE", teamA, playerA, null, Map.of()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("no event called");
        assertThatThrownBy(() -> send("FOOTBALL.GOAL", teamA, playerA, null, goal("HAND")))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("Invalid meta");
        assertThatThrownBy(() -> send("FOOTBALL.GOAL", teamA, playerA, null, Map.of()))
                .isInstanceOf(ConstraintViolationException.class);
        when(permissions.hasPermission(any(), any())).thenReturn(false);
        assertThatThrownBy(() -> send("FOOTBALL.GOAL", teamA, playerA, null, goal("NORMAL")))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void otherSportsWaitForTheirConsumer() {
        create(AvailableSports.CRICKET, FixtureStage.LEAGUE);
        assertRefused(() -> send("CRICKET.WICKET", teamA, playerA, null, Map.of()), "isn't available for cricket");
    }

    private void create(AvailableSports sport, FixtureStage stage) {
        Tournaments tournament = new Tournaments();
        tournament.setName("Cup");
        tournament.setSlug("test-" + UUID.randomUUID());
        tournament.setSport(sport);
        tournament.setFormat(stage == FixtureStage.LEAGUE ? SportFormates.LEAGUE : SportFormates.KNOCKOUT);
        tournament.setTotalTeams(2);
        tournament.setTournamentStatus(TournamentStatus.LIVE);
        entityManager.persist(tournament);
        TournamentTeams a = team(tournament, "A", "Asha", "Ravi");
        TournamentTeams b = team(tournament, "B", "Kiran");
        Fixture fixture = new Fixture(tournament, "Round 1");
        fixture.setStage(stage);
        entityManager.persist(fixture);
        TournamentMatch match = new TournamentMatch(fixture);
        match.setTeamA(a);
        match.setTeamB(b);
        match.setStatus(MatchStatus.LIVE);
        entityManager.persist(match);
        sync();
        matchId = match.getId();
        teamA = a.getId();
        teamB = b.getId();
        playerA = a.getMembers().getFirst().getId();
        otherA = a.getMembers().get(1).getId();
        playerB = b.getMembers().getFirst().getId();
    }

    private TournamentTeams team(Tournaments tournament, String name, String... players) {
        TournamentTeams team = new TournamentTeams();
        team.setTournament(tournament);
        team.setName(name);
        List.of(players).forEach(player -> team.addMember(new TournamentTeamMember(player, null, null)));
        entityManager.persist(team);
        return team;
    }

    private Map<String, Object> goal(String method) {
        return Map.of("scoringMethod", method, "matchTime", time("FIRST_HALF"));
    }

    private Map<String, Object> time(String period) {
        return Map.of("period", period, "minute", 35);
    }

    private void segment(String change, String period) {
        send("MATCH.SEGMENT_" + change, null, null, null, Map.of("segmentType", period));
    }

    private void send(String type, Long teamId, Long actorId, Long relatedActorId, Map<String, Object> meta) {
        var response = service.publishEvent(matchId,
                new MatchEventRequest(type, teamId, actorId, relatedActorId, next, null, meta)).getBody();
        next = response.nextSequenceNumber();
        sync();
    }

    private void edit(long sequenceNumber, String type, Long teamId, Long actorId, Map<String, Object> meta) {
        service.updateEvent(matchId, sequenceNumber,
                new MatchEventRequest(type, teamId, actorId, null, sequenceNumber, null, meta));
        sync();
    }

    private void undo(long sequenceNumber) {
        service.deleteEvent(matchId, sequenceNumber);
        sync();
    }

    private MatchResponse status(MatchStatus status, MatchResult result) {
        MatchResponse response = matches.updateStatus(matchId, new MatchStatusRequest(status, result)).getBody();
        sync();
        return response;
    }

    private MatchResponse match() {
        return queries.getMatch(matchId).getBody();
    }

    /** As saved in the database. */
    private FootBallScoreboard score() {
        return (FootBallScoreboard) match().score();
    }

    private void sync() {
        entityManager.flush();
        entityManager.clear();
    }

    private void assertRefused(Runnable change, String message) {
        assertThatThrownBy(change::run).isInstanceOf(TournamentRulesViolationException.class)
                .hasMessageContaining(message);
        entityManager.clear();
    }
}
