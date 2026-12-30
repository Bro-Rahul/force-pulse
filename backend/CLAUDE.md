# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Backend of "Pulse", a sports tournament and player auction platform. The git root is `..`; the Next.js frontend in `../frontend` has its own `CLAUDE.md`.

Spring Boot 4.2, Java 21, Maven, PostgreSQL, Redis, Flyway, MapStruct, Lombok.

`docs/` explains the backend: `docs/architecture.md` for what features share, and `docs/features/<feature>/` for each one (rules, API, schema, Redis, realtime, tests). Update the matching files when behaviour changes.

## Commands

- `./mvnw spring-boot:run`: serve at `http://localhost:8080/v1/api` (every route is under that context path; Swagger UI at `/v1/api/swagger-ui/index.html`)
- `./mvnw clean package -DskipTests`: build the jar
- `./mvnw test`: all tests
- `./mvnw test -Dtest=SaveFixturesTests`: one class; `-Dtest='SaveFixturesTests#groupsThenKnockout'`: one method

No linter or formatter is set up.

Running the app needs PostgreSQL (database `forcepulse` on localhost:5432). Redis (localhost:6379) is only needed for live match streaming; scoring works without it.

`MapperTests` needs nothing running. The other tests are `@SpringBootTest` and use the **configured development database**; there is no test profile or Testcontainers. Those that write are `@Transactional`, so they roll back. `LiveMatchStreamTests` also needs Redis.

`src/main/resources/application.properties` and `.mvn/` are git-ignored, so a fresh clone has neither (use a system `mvn` if the wrapper fails). Someone else won't get a new property from a commit: tell the user when you add one.

## Structure

Packages under `com.force.pulse` are grouped by feature, each with `controller`, `service`, `repository`, `model`, `dto`, `mapper`, `exception` and sometimes `permission`. Shared code is in `common`.

- Most features split reads from writes: `*QueryController`/`*QueryService` and `*CommandController`/`*CommandService`.
- Services return DTOs (or nothing) and controllers build the `ResponseEntity` and choose the status. No service may use `ResponseEntity` or `HttpStatus`.
- `teams` are permanent teams with members. `tournamentTeam` is a team's entry in one tournament (`TournamentTeams`), with its own line-up (`TournamentTeamMember`). Matches, scores and events refer to **tournament team and line-up member ids**, not `Teams` or `Users` ids.

## Security

- `SecurityConfig` permits every request. An endpoint is only protected by its own `@PreAuthorize`, so a new endpoint without one is public.
- Login exchanges a Google ID token for the backend's JWT (`AuthService`). `JwtAuthFilter` sets a `CustomUserDetails` principal; an invalid token means an anonymous request, so protected endpoints answer 403, not 401.
- `@PreAuthorize` checks only authentication or the `ADMIN` role. Rights over a particular record are checked in the service: `TournamentPermissionManager` (`TOURNAMENT_ADMIN` implies `EDIT` and `SCORER`, stored per user and tournament in `TournamentAccessControl`), `TeamPermissions` (team admin only), `AuctionAccess` (owner only).

## Errors

`GlobalExceptionHandler` turns everything into `ApiErrors`. Domain exceptions extend `BusinessException` with their own status and code. `TournamentRulesViolationException` is for broken tournament or match rules, `IllegalArgumentException` for bad input (400). Messages are written for end users, because they are returned as they are. Any other `RuntimeException` becomes a 400 too, so a bug shows up as `RUNTIME_ERROR` rather than a 500.

## Database

- Flyway owns the schema and Hibernate only validates it, so every entity change needs a migration: `src/main/resources/db/migration/V<yyyyMMddHHmmss>__<name>.sql`. Add a new one instead of editing one that has been applied.
- Sport-specific or flexible data is JSONB (`@JdbcTypeCode(SqlTypes.JSON)`): `Tournaments.additionalDetails`, `TournamentMatch.score`, `MatchEvent.meta`, permissions.
- `open-in-view` is off: map entities to DTOs inside the service's transaction.
- Changes that must not overlap take a pessimistic lock with a `find…ForUpdate` query. `FixtureCommandService` locks the tournament, `MatchCommandService` the tournament and then the match; scoring locks only the match. Keep that order.

MapStruct mappers are Spring beans; `TextMapper` in `common/mapper` has the text clean-up methods (`qualifiedByName`).

## Finished tournaments

`Tournaments.isFinished()` (marked `COMPLETED`, or the end date has passed) freezes the sport rules, teams, fixtures, matches and scores. The other details (name, dates, banner, logo, facilities) freeze only once it's `COMPLETED`, so an organiser can still extend one whose end date has passed. A `COMPLETED` one can't be deleted either. Managing access stays possible. A new command on a tournament's data must check this too. The frontend's `isTournamentFinished` has the same rule.

## Matches and live scoring

This spans `matches`, `scoreBoard` and `tournamentTeam`:

1. **Fixtures.** A `Fixture` is a named round holding `TournamentMatch`es, in a `LEAGUE` or `KNOCKOUT` stage. The frontend draws a whole stage and `FixtureCommandService.saveFixtures` replaces the stored one. The backend never generates fixtures.
2. **Stage rules.** In `LEAGUE_PLUS_KNOCKOUT`, the knockout can only be created once every league match is finished or cancelled, and the league is frozen while a knockout exists. Knockout matches link through `nextMatch` and `nextMatchSlot`; completing one moves its winner on.
3. **Scoring is event-sourced.** `ScoreEventPublisherService` checks `MatchEvent`s, saves them through `MatchEventPublisher` and recalculates `TournamentMatch.score` from all of them after every add, edit or delete. Never set the score directly. The client sends the next `sequenceNumber`, and a stale one is refused.
4. **Sports plug in** through `SportEventConsumer` (`validate` and `calculate`). Only football exists. To add a sport, implement it as a component and register its `Scoreboard` in that interface's `@JsonSubTypes`. Event types are namespaced: `FOOTBALL.GOAL`, or `MATCH.*` for the start and end of periods.
5. **Live updates.** Services publish a `LiveMessage` as a Spring event. After the commit, `MatchEventDispatcher` adds it to the match's Redis stream (`LiveMatchStream`) and notifies all servers over pub/sub; `LiveMatchHub` sends it to viewers by SSE (`/matches/{id}/live`), resuming from `Last-Event-ID`. The database is the source of truth: a missing or incomplete stream is rebuilt from it, and a status change always rebuilds it. Code that changes a match's status, score or events must publish a `LiveMessage` (edits to a scheduled match's time or venue currently don't).

## Auctions

Independent of tournaments. Every live action goes through one endpoint, `POST /auctions/{id}/commands`, to `AuctionLiveService.run`, which locks the auction, checks the rules against an `AuctionBoard` (a snapshot with the derived budgets and bid limits) and saves. Any change the overlay shows must call `AuctionAccess.changed` inside the transaction, which updates the broadcast overlays after the commit. `OverlayHub` keeps its SSE viewers in memory, so unlike match streaming it works on one server only. Overlays are public through a token.

## Uploads

`FileStorageService` stores files under `media.upload-dir` (`uploads/`, relative to the working directory) and returns a relative path, which is what the database holds. They are served at `/v1/api/media/<path>`.
