package com.force.pulse.matches.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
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
import com.force.pulse.matches.exception.FixtureNotFoundException;
import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchSlot;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.repository.FixtureRepo;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.scoreBoard.live.LiveMessage;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentGroup;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentGroupRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.SportFormates;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

/**
 * Organisers arranging a tournament's fixtures and matches, and scorers moving a match along. Every method locks
 * the tournament first, so its teams can't change and it can't be finished meanwhile.
 */
@Service
@RequiredArgsConstructor
public class MatchCommandService {

    private final MatchMapper matchMapper;
    private final TournamentRepo tournamentRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentPermissionManager permissions;
    private final FixtureRepo fixtureRepo;
    private final MatchRepo matchRepo;
    private final TournamentGroupRepo groupRepo;
    private final ApplicationEventPublisher live;

    /** Saves a whole stage as the frontend drew it, in place of the one before. Refused once any of that was played. */
    @Transactional
    public ResponseEntity<List<FixtureResponse>> saveFixtures(String slug, SaveFixturesRequest request) {
        Tournaments tournament = editableTournament(slug);
        Long tournamentId = tournament.getId();
        FixtureStage stage = request.stage();
        checkStage(tournament, stage);
        if (stage == FixtureStage.LEAGUE)
            checkLeagueOpen(tournament);
        else if (!request.fixtures().isEmpty())
            checkLeagueFinished(tournament);
        if (matchRepo.existsByTournament_IdAndFixture_StageAndStatusIn(tournamentId, stage,
                List.of(MatchStatus.LIVE, MatchStatus.COMPLETED)))
            throw new TournamentRulesViolationException(
                    "Some of these matches have been played, so the fixtures can't be replaced");
        matchRepo.deleteStage(tournamentId, stage);
        fixtureRepo.deleteStage(tournamentId, stage);

        List<TournamentTeams> teams = tournamentTeamRepo.findByTournament_IdOrderById(tournamentId);
        saveGroups(tournament, teams, request);
        return ResponseEntity.ok(saveRounds(tournament, teams, request));
    }

    @Transactional
    public ResponseEntity<FixtureResponse> createFixture(String slug, FixtureRequest request) {
        Tournaments tournament = editableTournament(slug);
        String name = request.name().trim();
        if (fixtureRepo.existsByTournament_IdAndNameIgnoreCase(tournament.getId(), name))
            throw nameTaken(name);
        Fixture fixture = new Fixture(tournament, name);
        fixture.setStage(request.stage() != null ? request.stage()
                : tournament.getFormat() == SportFormates.KNOCKOUT ? FixtureStage.KNOCKOUT : FixtureStage.LEAGUE);
        checkStage(tournament, fixture.getStage());
        if (fixture.getStage() == FixtureStage.LEAGUE)
            checkLeagueOpen(tournament);
        else
            checkLeagueFinished(tournament);
        fixtureRepo.save(fixture);
        return ResponseEntity.status(201).body(matchMapper.toFixtureResponse(fixture, List.of()));
    }

    @Transactional
    public ResponseEntity<Void> renameFixture(String slug, Long fixtureId, FixtureRequest request) {
        Fixture fixture = fixture(editableTournament(slug), fixtureId);
        String name = request.name().trim();
        if (fixtureRepo.existsByTournament_IdAndNameIgnoreCaseAndIdNot(fixture.getTournament().getId(), name,
                fixtureId))
            throw nameTaken(name);
        fixture.setName(name);
        return ResponseEntity.noContent().build();
    }

    /** Deletes its matches too, unless one has already been played. */
    @Transactional
    public ResponseEntity<Void> deleteFixture(String slug, Long fixtureId) {
        Fixture fixture = fixture(editableTournament(slug), fixtureId);
        if (matchRepo.existsByFixture_IdAndStatusIn(fixtureId, List.of(MatchStatus.LIVE, MatchStatus.COMPLETED)))
            throw new TournamentRulesViolationException(
                    "Some of its matches have been played, so this fixture can't be deleted");
        if (matchRepo.isInBracket(fixtureId))
            throw inBracket();
        matchRepo.deleteByFixture_Id(fixtureId);
        fixtureRepo.delete(fixture);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<MatchResponse> createMatch(String slug, Long fixtureId, MatchRequest request) {
        TournamentMatch match = new TournamentMatch(fixture(editableTournament(slug), fixtureId));
        if (match.getFixture().getStage() == FixtureStage.LEAGUE)
            checkLeagueOpen(match.getTournament());
        fill(match, request);
        return ResponseEntity.status(201).body(matchMapper.toResponse(matchRepo.save(match)));
    }

    /** Changes the teams, time or venue, until the match starts. */
    @Transactional
    public ResponseEntity<MatchResponse> updateMatch(Long matchId, MatchRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        checkCanEdit(match.getTournament());
        if (match.getStatus() != MatchStatus.SCHEDULED)
            throw new TournamentRulesViolationException("Only a scheduled match can be changed");
        fill(match, request);
        return ResponseEntity.ok(matchMapper.toResponse(match));
    }

    /** Sets, changes or clears when a match is played, until it starts. */
    @Transactional
    public ResponseEntity<MatchResponse> updateTime(Long matchId, MatchTimeRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        checkCanEdit(match.getTournament());
        if (match.getStatus() != MatchStatus.SCHEDULED)
            throw new TournamentRulesViolationException("Only a scheduled match can get another time");
        checkDate(match.getTournament(), request.startTime());
        match.setStartTime(request.startTime());
        checkNoClash(match);
        return ResponseEntity.ok(matchMapper.toResponse(match));
    }

    /** For editors and scorers. Completing a match also sets its result; completing it again corrects the result. */
    @Transactional
    public ResponseEntity<MatchResponse> updateStatus(Long matchId, MatchStatusRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        Tournaments tournament = match.getTournament();
        if (!permissions.hasPermission(tournament, TournamentPermission.SCORER)
                && !permissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a scorer or tournament manager can change a match's status");
        checkNotFinished(tournament);

        MatchStatus status = request.status();
        MatchStatus current = match.getStatus();
        MatchResult result = request.result() == null && status == MatchStatus.COMPLETED && match.getScore() != null
                ? match.getScore().result()
                : request.result();
        if (match.getFixture().getStage() == FixtureStage.LEAGUE
                && (status != current || result != match.getResult()))
            checkLeagueOpen(tournament);
        if (status != current) {
            if (!current.canBecome(status))
                throw new TournamentRulesViolationException("A " + current.name().toLowerCase() + " match can't become "
                        + status.name().toLowerCase());
            if (status == MatchStatus.LIVE && tournament.getTournamentStatus() != TournamentStatus.LIVE)
                throw new TournamentRulesViolationException("Make the tournament live before starting a match");
            if (status == MatchStatus.LIVE && (match.getTeamA() == null || match.getTeamB() == null))
                throw new TournamentRulesViolationException("Both teams must be decided before this match starts");
            // Its teams can be changed once it's scheduled, but its events belong to these ones.
            if (status == MatchStatus.SCHEDULED && match.getScore() != null)
                throw new TournamentRulesViolationException(
                        "This match has a score. Undo its events before scheduling it again");
            // Another match may have taken this time since it was cancelled.
            if (current == MatchStatus.CANCELLED)
                checkNoClash(match);
            match.setStatus(status);
        }
        checkResult(match, status, result);
        match.setResult(result);
        sendWinnerOn(match);
        MatchResponse response = matchMapper.toResponse(match);
        live.publishEvent(LiveMessage.status(response));
        return ResponseEntity.ok(response);
    }

    @Transactional
    public ResponseEntity<Void> deleteMatch(Long matchId) {
        TournamentMatch match = lockedMatch(matchId);
        checkCanEdit(match.getTournament());
        if (match.getStatus() == MatchStatus.LIVE || match.getStatus() == MatchStatus.COMPLETED)
            throw new TournamentRulesViolationException("This match has been played, so it can't be deleted");
        if (match.getNextMatch() != null || matchRepo.existsByNextMatch_Id(matchId))
            throw inBracket();
        matchRepo.delete(match);
        return ResponseEntity.noContent().build();
    }

    /** Replaces the groups when the league is saved. Every team is in one group, or there are none. */
    private void saveGroups(Tournaments tournament, List<TournamentTeams> teams, SaveFixturesRequest request) {
        List<Group> groups = request.groups() == null ? List.of() : request.groups();
        boolean beforeKnockout = request.stage() == FixtureStage.LEAGUE
                && tournament.getFormat() == SportFormates.LEAGUE_PLUS_KNOCKOUT;
        if (!beforeKnockout) {
            if (!groups.isEmpty() || request.qualifiersPerGroup() != null)
                throw new TournamentRulesViolationException(
                        "Groups and qualifiers are only for the league of a league and knockout tournament");
            return;
        }
        teams.forEach(team -> team.setGroup(null));
        tournamentTeamRepo.flush();
        groupRepo.deleteByTournament_Id(tournament.getId());
        groupRepo.flush();

        Map<Long, TournamentTeams> ungrouped = byId(teams);
        Set<String> names = new HashSet<>();
        int smallest = teams.size();
        for (Group group : groups) {
            String name = group.name().trim();
            if (!names.add(name.toLowerCase()))
                throw new TournamentRulesViolationException("Two groups are called " + name);
            TournamentGroup saved = groupRepo.save(new TournamentGroup(tournament, name));
            for (Long teamId : group.teamIds()) {
                TournamentTeams team = ungrouped.remove(teamId);
                if (team == null)
                    throw new TournamentRulesViolationException(
                            name + " has a team that is in another group or isn't in the tournament");
                team.setGroup(saved);
            }
            smallest = Math.min(smallest, group.teamIds().size());
        }
        if (!groups.isEmpty() && !ungrouped.isEmpty())
            throw new TournamentRulesViolationException("These teams aren't in a group: " + ungrouped.values().stream()
                    .map(TournamentTeams::getName).collect(Collectors.joining(", ")));
        if (request.qualifiersPerGroup() != null && request.qualifiersPerGroup() > smallest)
            throw new TournamentRulesViolationException("More teams qualify than there are in a group");
        tournament.setQualifiersPerGroup(request.qualifiersPerGroup());
    }

    private List<FixtureResponse> saveRounds(Tournaments tournament, List<TournamentTeams> teams,
            SaveFixturesRequest request) {
        Map<Long, TournamentTeams> teamsById = byId(teams);
        Map<String, TournamentMatch> matchesByKey = new HashMap<>();
        Map<Fixture, List<TournamentMatch>> saved = new LinkedHashMap<>();
        for (Round round : request.fixtures()) {
            String name = round.name().trim();
            if (fixtureRepo.existsByTournament_IdAndNameIgnoreCase(tournament.getId(), name))
                throw nameTaken(name);
            Fixture fixture = new Fixture(tournament, name);
            fixture.setStage(request.stage());
            fixtureRepo.save(fixture);
            List<TournamentMatch> matches = new ArrayList<>();
            for (DrawnMatch drawn : round.matches()) {
                TournamentMatch match = new TournamentMatch(fixture);
                match.setTeamA(drawnTeam(teamsById, drawn.teamAId()));
                match.setTeamB(drawnTeam(teamsById, drawn.teamBId()));
                checkTeams(match);
                if (request.stage() == FixtureStage.KNOCKOUT)
                    match.setBracketPosition(matches.size() + 1);
                if (matchesByKey.put(drawn.key(), match) != null)
                    throw new TournamentRulesViolationException("Two matches have the key " + drawn.key());
                matches.add(matchRepo.save(match));
            }
            saved.put(fixture, matches);
        }
        linkBracket(request, matchesByKey);
        return saved.entrySet().stream()
                .map(entry -> matchMapper.toFixtureResponse(entry.getKey(),
                        entry.getValue().stream().map(matchMapper::toResponse).toList()))
                .toList();
    }

    /** Goes from the last round back, so the matches seen so far are the ones in later rounds. */
    private void linkBracket(SaveFixturesRequest request, Map<String, TournamentMatch> matchesByKey) {
        Set<String> later = new HashSet<>();
        Set<String> places = new HashSet<>();
        for (Round round : request.fixtures().reversed()) {
            for (DrawnMatch drawn : round.matches()) {
                if (drawn.nextKey() == null && drawn.nextSlot() == null)
                    continue;
                if (request.stage() != FixtureStage.KNOCKOUT)
                    throw new TournamentRulesViolationException("Only a knockout match can lead to another match");
                if (drawn.nextSlot() == null || !later.contains(drawn.nextKey()))
                    throw new TournamentRulesViolationException(
                            "A winner in " + round.name() + " must go to a place in a later round");
                TournamentMatch next = matchesByKey.get(drawn.nextKey());
                if (next.getTeam(drawn.nextSlot()) != null || !places.add(drawn.nextSlot() + drawn.nextKey()))
                    throw new TournamentRulesViolationException(
                            "A winner in " + round.name() + " goes to a place that is already taken");
                TournamentMatch match = matchesByKey.get(drawn.key());
                match.setNextMatch(next);
                match.setNextMatchSlot(drawn.nextSlot());
            }
            round.matches().forEach(drawn -> later.add(drawn.key()));
        }
    }

    /** Puts the winner in the next match, or takes back the one put there before, unless that match has started. */
    private void sendWinnerOn(TournamentMatch match) {
        TournamentMatch next = match.getNextMatch();
        if (next == null || Objects.equals(idOf(next.getTeam(match.getNextMatchSlot())), idOf(match.getWinner())))
            return;
        if (next.getStatus() == MatchStatus.LIVE || next.getStatus() == MatchStatus.COMPLETED)
            throw new TournamentRulesViolationException(
                    "The next match has already started, so this result can't be changed");
        next.setTeam(match.getNextMatchSlot(), match.getWinner());
        live.publishEvent(LiveMessage.status(matchMapper.toResponse(next)));
    }

    private TournamentTeams drawnTeam(Map<Long, TournamentTeams> teams, Long teamId) {
        if (teamId != null && !teams.containsKey(teamId))
            throw notInTournament();
        return teamId == null ? null : teams.get(teamId);
    }

    private Map<Long, TournamentTeams> byId(List<TournamentTeams> teams) {
        return teams.stream().collect(Collectors.toMap(TournamentTeams::getId, Function.identity()));
    }

    private Long idOf(TournamentTeams team) {
        return team == null ? null : team.getId();
    }

    private void checkStage(Tournaments tournament, FixtureStage stage) {
        SportFormates format = tournament.getFormat();
        if (format == SportFormates.LEAGUE && stage != FixtureStage.LEAGUE
                || format == SportFormates.KNOCKOUT && stage != FixtureStage.KNOCKOUT)
            throw new TournamentRulesViolationException(
                    "This tournament's format has no " + stage.name().toLowerCase() + " matches");
    }

    /** The knockout's teams come from the league, so the league can't change under them. */
    private void checkLeagueOpen(Tournaments tournament) {
        if (tournament.getFormat() == SportFormates.LEAGUE_PLUS_KNOCKOUT
                && fixtureRepo.existsByTournament_IdAndStage(tournament.getId(), FixtureStage.KNOCKOUT))
            throw new TournamentRulesViolationException(
                    "The knockout has been created, so the league can't be changed. Clear the knockout first");
    }

    private void checkLeagueFinished(Tournaments tournament) {
        if (matchRepo.existsByTournament_IdAndFixture_StageAndStatusIn(tournament.getId(), FixtureStage.LEAGUE,
                List.of(MatchStatus.SCHEDULED, MatchStatus.LIVE)))
            throw new TournamentRulesViolationException("Finish or cancel every league match before the knockout");
    }

    private void checkTeams(TournamentMatch match) {
        TournamentTeams teamA = match.getTeamA();
        TournamentTeams teamB = match.getTeamB();
        if (match.getFixture().getStage() == FixtureStage.LEAGUE && (teamA == null || teamB == null))
            throw new TournamentRulesViolationException("Choose both teams of every league match");
        if (teamA != null && teamB != null && teamA.getId().equals(teamB.getId()))
            throw new TournamentRulesViolationException("Choose two different teams");
    }

    /** A place that an earlier match decides can only be filled by hand if that match is cancelled. */
    private void checkPlace(TournamentMatch match, MatchSlot slot, TournamentTeams team) {
        if (match.getId() == null || Objects.equals(idOf(match.getTeam(slot)), idOf(team)))
            return;
        matchRepo.findByNextMatch_IdAndNextMatchSlot(match.getId(), slot)
                .filter(earlier -> earlier.getStatus() != MatchStatus.CANCELLED)
                .ifPresent(earlier -> {
                    throw new TournamentRulesViolationException(
                            "The winner of an earlier match gets this place, so its team can't be chosen");
                });
    }

    private void checkResult(TournamentMatch match, MatchStatus status, MatchResult result) {
        Tournaments tournament = match.getTournament();
        if (status != MatchStatus.COMPLETED) {
            if (result != null)
                throw new TournamentRulesViolationException("Only a completed match has a result");
            return;
        }
        if (result == null)
            throw new TournamentRulesViolationException("Choose who won, or a draw");
        if (result != MatchResult.DRAW)
            return;
        if (match.getFixture().getStage() == FixtureStage.KNOCKOUT)
            throw new TournamentRulesViolationException("A knockout match needs a winner");
        if (tournament.getSport() == AvailableSports.BADMINTON || tournament.getSport() == AvailableSports.PICKLEBALL)
            throw new TournamentRulesViolationException("A " + tournament.getSport().name().toLowerCase()
                    + " match can't be a draw");
    }

    private void fill(TournamentMatch match, MatchRequest request) {
        Tournaments tournament = match.getTournament();
        TournamentTeams teamA = team(tournament, request.teamAId());
        TournamentTeams teamB = team(tournament, request.teamBId());
        checkDate(tournament, request.startTime());
        checkPlace(match, MatchSlot.A, teamA);
        checkPlace(match, MatchSlot.B, teamB);

        matchMapper.updateMatch(request, teamA, teamB, match);
        checkTeams(match);
        checkNoClash(match);
    }

    private TournamentTeams team(Tournaments tournament, Long tournamentTeamId) {
        return tournamentTeamId == null ? null
                : tournamentTeamRepo.findByIdAndTournament_Id(tournamentTeamId, tournament.getId())
                        .orElseThrow(this::notInTournament);
    }

    private TeamsNotFoundException notInTournament() {
        return new TeamsNotFoundException("This team isn't in the tournament");
    }

    private void checkDate(Tournaments tournament, LocalDateTime startTime) {
        if (startTime == null)
            return;
        LocalDate date = startTime.toLocalDate();
        if (tournament.getStartDate() != null && date.isBefore(tournament.getStartDate().toLocalDate())
                || tournament.getEndDate() != null && date.isAfter(tournament.getEndDate().toLocalDate()))
            throw new TournamentRulesViolationException("The match must be within the tournament's dates");
    }

    private void checkNoClash(TournamentMatch match) {
        if (match.getStartTime() == null)
            return;
        List<Long> teamIds = Stream.of(match.getTeamA(), match.getTeamB()).filter(Objects::nonNull)
                .map(TournamentTeams::getId).toList();
        matchRepo.findClashes(match.getStartTime(), teamIds).stream()
                .filter(other -> !other.getId().equals(match.getId()))
                .findFirst()
                .ifPresent(other -> {
                    // The other match may still have an empty place.
                    TournamentTeams busy = other.getTeamA() != null && teamIds.contains(other.getTeamA().getId())
                            ? other.getTeamA()
                            : other.getTeamB();
                    throw new TournamentRulesViolationException(busy.getName() + " already has a match at this time");
                });
    }

    private Tournaments editableTournament(String slug) {
        Tournaments tournament = tournamentRepo.findBySlugForUpdate(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        checkCanEdit(tournament);
        return tournament;
    }

    private void checkCanEdit(Tournaments tournament) {
        if (!permissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a tournament manager can arrange matches");
        checkNotFinished(tournament);
    }

    private void checkNotFinished(Tournaments tournament) {
        if (tournament.isFinished() || tournament.getTournamentStatus() == TournamentStatus.DELETED)
            throw new TournamentRulesViolationException(
                    "This tournament has finished, so its matches can't be changed");
    }

    private Fixture fixture(Tournaments tournament, Long fixtureId) {
        return fixtureRepo.findByIdAndTournament_Id(fixtureId, tournament.getId())
                .orElseThrow(FixtureNotFoundException::new);
    }

    /** Locks its tournament, then the match, whose score changes without locking the tournament. */
    private TournamentMatch lockedMatch(Long matchId) {
        tournamentRepo.findByMatchForUpdate(matchId).orElseThrow(MatchNotFoundException::new);
        return matchRepo.findByIdForUpdate(matchId).orElseThrow(MatchNotFoundException::new);
    }

    private TournamentRulesViolationException inBracket() {
        return new TournamentRulesViolationException(
                "This is part of a knockout bracket, so it can't be deleted alone. Save the whole knockout again");
    }

    private TournamentRulesViolationException nameTaken(String name) {
        return new TournamentRulesViolationException("This tournament already has a fixture called " + name);
    }
}
