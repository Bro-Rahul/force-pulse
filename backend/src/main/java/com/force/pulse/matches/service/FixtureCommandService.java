package com.force.pulse.matches.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.matches.dto.FixtureRequest;
import com.force.pulse.matches.dto.FixtureResponse;
import com.force.pulse.matches.dto.SaveFixturesRequest;
import com.force.pulse.matches.dto.SaveFixturesRequest.DrawnMatch;
import com.force.pulse.matches.dto.SaveFixturesRequest.Group;
import com.force.pulse.matches.dto.SaveFixturesRequest.Round;
import com.force.pulse.matches.exception.FixtureNotFoundException;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.permission.MatchPermission;
import com.force.pulse.matches.repository.FixtureRepo;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.matches.util.MatchUtil;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentGroup;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentGroupRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.SportFormates;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

/**
 * Organisers arranging a tournament's fixtures. Every method locks the
 * tournament first, so its teams can't change and it can't be finished
 * meanwhile.
 */
@Service
@RequiredArgsConstructor
public class FixtureCommandService {

    private final MatchMapper matchMapper;
    private final TournamentRepo tournamentRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final MatchPermission permission;
    private final FixtureRepo fixtureRepo;
    private final MatchRepo matchRepo;
    private final TournamentGroupRepo groupRepo;
    private final FixtureQueryService fixtureQueries;

    /**
     * Saves a whole stage as the frontend drew it, in place of the one before.
     * Refused once any of that was played.
     */
    @Transactional
    public List<FixtureResponse> saveFixtures(String slug, SaveFixturesRequest request) {
        Tournaments tournament = editableTournament(slug);
        Long tournamentId = tournament.getId();
        FixtureStage stage = request.stage();
        checkStage(tournament, stage);
        if (stage == FixtureStage.LEAGUE)
            fixtureQueries.checkLeagueOpen(tournament);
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
        return saveRounds(tournament, teams, request);
    }

    @Transactional
    public FixtureResponse createFixture(String slug, FixtureRequest request) {
        Tournaments tournament = editableTournament(slug);
        String name = request.name().trim();
        if (fixtureRepo.existsByTournament_IdAndNameIgnoreCase(tournament.getId(), name))
            throw nameTaken(name);
        Fixture fixture = new Fixture(tournament, name);
        fixture.setStage(request.stage() != null ? request.stage()
                : tournament.getFormat() == SportFormates.KNOCKOUT ? FixtureStage.KNOCKOUT : FixtureStage.LEAGUE);
        checkStage(tournament, fixture.getStage());
        if (fixture.getStage() == FixtureStage.LEAGUE)
            fixtureQueries.checkLeagueOpen(tournament);
        else
            checkLeagueFinished(tournament);
        fixtureRepo.save(fixture);
        return matchMapper.toFixtureResponse(fixture, List.of());
    }

    @Transactional
    public void renameFixture(String slug, Long fixtureId, FixtureRequest request) {
        Fixture fixture = fixture(editableTournament(slug), fixtureId);
        String name = request.name().trim();
        if (fixtureRepo.existsByTournament_IdAndNameIgnoreCaseAndIdNot(fixture.getTournament().getId(), name,
                fixtureId))
            throw nameTaken(name);
        fixture.setName(name);
    }

    /** Deletes its matches too, unless one has already been played. */
    @Transactional
    public void deleteFixture(String slug, Long fixtureId) {
        Fixture fixture = fixture(editableTournament(slug), fixtureId);
        if (matchRepo.existsByFixture_IdAndStatusIn(fixtureId, List.of(MatchStatus.LIVE, MatchStatus.COMPLETED)))
            throw new TournamentRulesViolationException(
                    "Some of its matches have been played, so this fixture can't be deleted");
        if (matchRepo.isInBracket(fixtureId))
            throw MatchUtil.inBracket();
        matchRepo.deleteByFixture_Id(fixtureId);
        fixtureRepo.delete(fixture);
    }

    /**
     * Replaces the groups when the league is saved. Every team is in one group, or
     * there are none.
     */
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
                MatchUtil.checkTeams(match);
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

    /**
     * Goes from the last round back, so the matches seen so far are the ones in
     * later rounds.
     */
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

    private TournamentTeams drawnTeam(Map<Long, TournamentTeams> teams, Long teamId) {
        if (teamId != null && !teams.containsKey(teamId))
            throw MatchUtil.notInTournament();
        return teamId == null ? null : teams.get(teamId);
    }

    private Map<Long, TournamentTeams> byId(List<TournamentTeams> teams) {
        return teams.stream().collect(Collectors.toMap(TournamentTeams::getId, Function.identity()));
    }

    private void checkStage(Tournaments tournament, FixtureStage stage) {
        SportFormates format = tournament.getFormat();
        if (format == SportFormates.LEAGUE && stage != FixtureStage.LEAGUE
                || format == SportFormates.KNOCKOUT && stage != FixtureStage.KNOCKOUT)
            throw new TournamentRulesViolationException(
                    "This tournament's format has no " + stage.name().toLowerCase() + " matches");
    }

    private void checkLeagueFinished(Tournaments tournament) {
        if (matchRepo.existsByTournament_IdAndFixture_StageAndStatusIn(tournament.getId(), FixtureStage.LEAGUE,
                List.of(MatchStatus.SCHEDULED, MatchStatus.LIVE)))
            throw new TournamentRulesViolationException("Finish or cancel every league match before the knockout");
    }

    private Tournaments editableTournament(String slug) {
        Tournaments tournament = tournamentRepo.findBySlugForUpdate(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        permission.checkCanEdit(tournament);
        MatchUtil.checkNotFinished(tournament);
        return tournament;
    }

    private Fixture fixture(Tournaments tournament, Long fixtureId) {
        return fixtureRepo.findByIdAndTournament_Id(fixtureId, tournament.getId())
                .orElseThrow(FixtureNotFoundException::new);
    }

    private TournamentRulesViolationException nameTaken(String name) {
        return new TournamentRulesViolationException("This tournament already has a fixture called " + name);
    }
}
