package com.force.pulse.matches;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.matches.dto.FixtureRequest;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.MatchRequest;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.dto.MatchStatusRequest;
import com.force.pulse.matches.dto.MatchTimeRequest;
import com.force.pulse.matches.dto.SaveFixturesRequest;
import com.force.pulse.matches.dto.SaveFixturesRequest.DrawnMatch;
import com.force.pulse.matches.dto.SaveFixturesRequest.Group;
import com.force.pulse.matches.dto.SaveFixturesRequest.Round;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchSlot;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.service.FixtureCommandService;
import com.force.pulse.matches.service.FixtureQueryService;
import com.force.pulse.matches.service.MatchCommandService;
import com.force.pulse.matches.service.MatchQueryService;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.SportFormates;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;

import jakarta.persistence.EntityManager;

/** Runs against the configured database. Everything is rolled back. */
@SpringBootTest
@Transactional
class SaveFixturesTests {

    @Autowired
    private FixtureCommandService fixtures;
    @Autowired
    private FixtureQueryService fixtureQueries;
    @Autowired
    private MatchCommandService service;
    @Autowired
    private MatchQueryService queries;
    @Autowired
    private EntityManager entityManager;
    @MockitoBean
    private TournamentPermissionManager permissions;

    private Tournaments tournament;
    private final List<Long> teams = new ArrayList<>();

    @BeforeEach
    void allowEverything() {
        when(permissions.hasPermission(any(), any())).thenReturn(true);
    }

    @Test
    void groupsThenKnockout() {
        create(SportFormates.LEAGUE_PLUS_KNOCKOUT, 4);
        var league = new SaveFixturesRequest(FixtureStage.LEAGUE, 1,
                List.of(new Group("Group A", List.of(id(1), id(2))), new Group("Group B", List.of(id(3), id(4)))),
                List.of(new Round("Matchday 1", List.of(match("a", 1, 2), match("b", 3, 4)))));
        save(league);
        // Saving again replaces the first draw and its groups.
        List<MatchResponse> matches = save(league).getFirst().matches();
        assertThat(entityManager.find(TournamentTeams.class, id(3)).getGroup().getName()).isEqualTo("Group B");
        assertThat(entityManager.find(Tournaments.class, tournament.getId()).getQualifiersPerGroup()).isEqualTo(1);

        var knockout = knockout(new Round("Final", List.of(match("f", 1, 3))));
        assertRefused(() -> save(knockout), "Finish or cancel every league match");
        matches.forEach(match -> play(match.id(), MatchResult.TEAM_A_WON));
        save(knockout);
        assertThat(list()).extracting(FixtureResponse::stage)
                .containsExactly(FixtureStage.LEAGUE, FixtureStage.KNOCKOUT);
        assertRefused(() -> complete(matches.getFirst().id(), MatchResult.TEAM_B_WON), "Clear the knockout first");

        save(knockout());
        complete(matches.getFirst().id(), MatchResult.TEAM_B_WON);
        assertRefused(() -> save(league), "have been played");
    }

    @Test
    void byesAndWinnersGoOn() {
        create(SportFormates.KNOCKOUT, 6);
        List<FixtureResponse> saved = save(bracketOfSix());
        Long quarter = saved.getFirst().matches().getFirst().id();
        Long semi = saved.get(1).matches().getFirst().id();
        Long otherSemi = saved.get(1).matches().get(1).id();
        Long last = saved.get(2).matches().getFirst().id();
        assertThat(get(semi).teamA().id()).isEqualTo(id(1));
        assertThat(get(semi).teamB()).isNull();
        assertThat(get(otherSemi).bracketPosition()).isEqualTo(2);
        assertThat(get(semi).nextMatchId()).isEqualTo(last);

        assertRefused(() -> status(semi, MatchStatus.LIVE), "Both teams must be decided");
        assertRefused(() -> service.updateMatch(semi, new MatchRequest(id(1), id(5), null, null)), "earlier match");
        // The final can have a venue before its teams are known.
        service.updateMatch(last, new MatchRequest(null, null, null, "Main ground"));
        assertThat(get(last).venue()).isEqualTo("Main ground");
        assertRefused(() -> service.deleteMatch(quarter), "bracket");
        assertRefused(() -> fixtures.deleteFixture(tournament.getSlug(), saved.get(2).id()), "bracket");

        status(quarter, MatchStatus.LIVE);
        assertRefused(() -> service.updateMatch(quarter, new MatchRequest(id(4), id(5), null, "x")), "scheduled");
        assertRefused(() -> complete(quarter, MatchResult.DRAW), "needs a winner");
        complete(quarter, MatchResult.TEAM_B_WON);
        assertThat(get(semi).teamB().id()).isEqualTo(id(5));
        complete(quarter, MatchResult.TEAM_A_WON);
        assertThat(get(semi).teamB().id()).isEqualTo(id(4));

        play(semi, MatchResult.TEAM_A_WON);
        assertThat(get(last).teamA().id()).isEqualTo(id(1));
        assertRefused(() -> complete(quarter, MatchResult.TEAM_B_WON), "already started");
        status(semi, MatchStatus.LIVE);
        assertThat(get(last).teamA()).isNull();
        assertRefused(() -> save(bracketOfSix()), "have been played");
    }

    @Test
    void savingAgainReplacesTheBracketAndCancelledMatchesFreeTheirPlace() {
        create(SportFormates.KNOCKOUT, 6);
        save(bracketOfSix());
        List<FixtureResponse> saved = save(bracketOfSix());
        assertThat(list()).hasSize(3);
        Long semi = saved.get(1).matches().getFirst().id();
        status(saved.getFirst().matches().getFirst().id(), MatchStatus.CANCELLED);
        service.updateMatch(semi, new MatchRequest(id(1), id(5), null, null));
        assertThat(get(semi).teamB().id()).isEqualTo(id(5));
        save(knockout());
        assertThat(list()).isEmpty();
    }

    @Test
    void refusesFixturesThatDontFit() {
        create(SportFormates.LEAGUE_PLUS_KNOCKOUT, 4);
        // The league first: a refused knockout leaves rows in this one transaction, which would close it.
        assertRefused(() -> save(new SaveFixturesRequest(FixtureStage.LEAGUE, null, null,
                List.of(new Round("Day 1", List.of(new DrawnMatch("a", id(1), null, null, null)))))), "both teams");
        assertRefused(() -> save(new SaveFixturesRequest(FixtureStage.LEAGUE, null,
                List.of(new Group("A", List.of(id(1), id(2)))), List.of())), "aren't in a group");
        assertRefused(() -> save(new SaveFixturesRequest(FixtureStage.LEAGUE, null,
                List.of(new Group("A", List.of(id(1), id(1)))), List.of())), "another group");
        assertRefused(() -> save(knockout(new Round("Semi", List.of(new DrawnMatch("s", id(1), id(2), "f", MatchSlot.A))),
                new Round("Final", List.of(match("f", 3, 4))))), "already taken");
        assertRefused(() -> save(knockout(new Round("Final", List.of(new DrawnMatch("f", id(1), id(2), "f",
                MatchSlot.A))))), "later round");
    }

    @Test
    void timeCanChangeUntilTheMatchStarts() {
        create(SportFormates.LEAGUE, 3);
        LocalDateTime day = LocalDateTime.now().plusDays(5).withHour(16).withMinute(0).withSecond(0).withNano(0);
        Tournaments saved = entityManager.find(Tournaments.class, tournament.getId());
        saved.setStartDate(day.minusDays(1));
        saved.setEndDate(day.plusDays(1));
        List<MatchResponse> matches = save(new SaveFixturesRequest(FixtureStage.LEAGUE, null, null,
                List.of(new Round("Day 1", List.of(match("a", 1, 2), match("b", 2, 3)))))).getFirst().matches();
        Long first = matches.getFirst().id();
        Long second = matches.get(1).id();

        time(first, day);
        assertThat(get(first).startTime()).isEqualTo(day);
        assertThat(get(first).teamA().id()).isEqualTo(id(1));
        assertRefused(() -> time(second, day), "already has a match at this time");
        assertRefused(() -> time(second, day.plusDays(2)), "within the tournament's dates");
        time(second, day.plusHours(2));
        time(first, null);
        assertThat(get(first).startTime()).isNull();

        // The time is only information: the match can start without one, or days before it.
        status(first, MatchStatus.LIVE);
        status(second, MatchStatus.LIVE);
        assertRefused(() -> time(first, day), "Only a scheduled match");
    }

    @Test
    void roundsAndMatchesChangeOneAtATime() {
        create(SportFormates.LEAGUE_PLUS_KNOCKOUT, 4);
        String slug = tournament.getSlug();
        Long round = fixtures.createFixture(slug, new FixtureRequest(" Day 1 ", FixtureStage.LEAGUE)).id();
        sync();
        assertThat(list()).singleElement().satisfies(saved -> {
            assertThat(saved.name()).isEqualTo("Day 1");
            assertThat(saved.matches()).isEmpty();
        });
        assertRefused(() -> fixtures.createFixture(slug, new FixtureRequest("day 1", FixtureStage.LEAGUE)),
                "already has a fixture called");
        fixtures.renameFixture(slug, round, new FixtureRequest("Opening day", null));
        assertRefused(() -> service.createMatch(slug, round, new MatchRequest(id(1), null, null, null)), "both teams");
        Long match = service.createMatch(slug, round, new MatchRequest(id(1), id(2), null, " Turf 2 ")).id();
        sync();
        assertThat(get(match).fixtureName()).isEqualTo("Opening day");
        assertThat(get(match).venue()).isEqualTo("Turf 2");
        service.updateMatch(match, new MatchRequest(id(3), id(2), null, null));
        sync();
        assertThat(get(match).teamA().id()).isEqualTo(id(3));
        assertRefused(() -> fixtures.createFixture(slug, new FixtureRequest("Final", FixtureStage.KNOCKOUT)),
                "Finish or cancel every league match");

        play(match, MatchResult.TEAM_A_WON);
        assertRefused(() -> service.deleteMatch(match), "has been played");
        assertRefused(() -> fixtures.deleteFixture(slug, round), "have been played");
        Long last = fixtures.createFixture(slug, new FixtureRequest("Final", FixtureStage.KNOCKOUT)).id();
        sync();
        assertRefused(() -> service.createMatch(slug, round, new MatchRequest(id(1), id(4), null, null)),
                "Clear the knockout first");
        Long decider = service.createMatch(slug, last, new MatchRequest(id(3), null, null, null)).id();
        sync();
        service.deleteMatch(decider);
        sync();
        fixtures.deleteFixture(slug, last);
        sync();
        assertThat(list()).extracting(FixtureResponse::id).containsExactly(round);
    }

    private void time(Long matchId, LocalDateTime startTime) {
        service.updateTime(matchId, new MatchTimeRequest(startTime));
        sync();
    }

    /** Teams 1 and 2 have byes: they start in the semi-finals. */
    private SaveFixturesRequest bracketOfSix() {
        return knockout(
                new Round("Quarter-finals", List.of(new DrawnMatch("q1", id(4), id(5), "s1", MatchSlot.B),
                        new DrawnMatch("q2", id(3), id(6), "s2", MatchSlot.B))),
                new Round("Semi-finals", List.of(new DrawnMatch("s1", id(1), null, "f", MatchSlot.A),
                        new DrawnMatch("s2", id(2), null, "f", MatchSlot.B))),
                new Round("Final", List.of(new DrawnMatch("f", null, null, null, null))));
    }

    private SaveFixturesRequest knockout(Round... rounds) {
        return new SaveFixturesRequest(FixtureStage.KNOCKOUT, null, null, List.of(rounds));
    }

    private DrawnMatch match(String key, int teamA, int teamB) {
        return new DrawnMatch(key, id(teamA), id(teamB), null, null);
    }

    private void create(SportFormates format, int size) {
        tournament = new Tournaments();
        tournament.setName("Cup");
        tournament.setSlug("test-" + UUID.randomUUID());
        tournament.setSport(AvailableSports.FOOTBALL);
        tournament.setFormat(format);
        tournament.setTotalTeams(size);
        tournament.setTournamentStatus(TournamentStatus.LIVE);
        entityManager.persist(tournament);
        for (int i = 1; i <= size; i++) {
            TournamentTeams team = new TournamentTeams();
            team.setTournament(tournament);
            team.setName("T" + i);
            entityManager.persist(team);
            teams.add(team.getId());
        }
        sync();
    }

    private Long id(int team) {
        return teams.get(team - 1);
    }

    private List<FixtureResponse> save(SaveFixturesRequest request) {
        List<FixtureResponse> saved = fixtures.saveFixtures(tournament.getSlug(), request);
        sync();
        return saved;
    }

    private List<FixtureResponse> list() {
        return fixtureQueries.listFixtures(tournament.getSlug());
    }

    private MatchResponse get(Long matchId) {
        return queries.getMatch(matchId);
    }

    private void play(Long matchId, MatchResult result) {
        status(matchId, MatchStatus.LIVE);
        complete(matchId, result);
    }

    private void complete(Long matchId, MatchResult result) {
        service.updateStatus(matchId, new MatchStatusRequest(MatchStatus.COMPLETED, result));
        sync();
    }

    private void status(Long matchId, MatchStatus status) {
        service.updateStatus(matchId, new MatchStatusRequest(status, null));
        sync();
    }

    /** Sends the changes to the database and checks the constraints that wait for the commit. */
    private void sync() {
        entityManager.flush();
        entityManager.createNativeQuery("SET CONSTRAINTS ALL IMMEDIATE").executeUpdate();
        entityManager.createNativeQuery("SET CONSTRAINTS ALL DEFERRED").executeUpdate();
        entityManager.clear();
    }

    /** Then forgets what the refused change did, as its transaction would be rolled back. */
    private void assertRefused(Runnable change, String message) {
        assertThatThrownBy(change::run).isInstanceOf(TournamentRulesViolationException.class)
                .hasMessageContaining(message);
        entityManager.clear();
    }
}
