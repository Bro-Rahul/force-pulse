package com.force.pulse.matches.service;

import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.matches.dto.MatchRequest;
import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.dto.MatchStatusRequest;
import com.force.pulse.matches.dto.MatchTimeRequest;
import com.force.pulse.matches.exception.FixtureNotFoundException;
import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchSlot;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.permission.MatchPermission;
import com.force.pulse.matches.repository.FixtureRepo;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.matches.util.MatchUtil;
import com.force.pulse.scoreBoard.live.LiveMessage;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

/**
 * Organisers changing a fixture's matches, and scorers moving a match along.
 * Every method locks the tournament first, so its teams can't change and it
 * can't be finished meanwhile.
 */
@Service
@RequiredArgsConstructor
public class MatchCommandService {

    private final MatchMapper matchMapper;
    private final TournamentRepo tournamentRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final MatchPermission permission;
    private final FixtureRepo fixtureRepo;
    private final MatchRepo matchRepo;
    private final FixtureQueryService fixtureQueries;
    private final ApplicationEventPublisher live;

    @Transactional
    public MatchResponse createMatch(String slug, Long fixtureId, MatchRequest request) {
        TournamentMatch match = new TournamentMatch(fixture(editableTournament(slug), fixtureId));
        if (match.getFixture().getStage() == FixtureStage.LEAGUE)
            fixtureQueries.checkLeagueOpen(match.getTournament());
        fill(match, request);
        return matchMapper.toResponse(matchRepo.save(match));
    }

    /** Changes the teams, time or venue, until the match starts. */
    @Transactional
    public MatchResponse updateMatch(Long matchId, MatchRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        checkEditable(match.getTournament());
        if (match.getStatus() != MatchStatus.SCHEDULED)
            throw new TournamentRulesViolationException("Only a scheduled match can be changed");
        fill(match, request);
        return matchMapper.toResponse(match);
    }

    /** Sets, changes or clears when a match is played, until it starts. */
    @Transactional
    public MatchResponse updateTime(Long matchId, MatchTimeRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        checkEditable(match.getTournament());
        if (match.getStatus() != MatchStatus.SCHEDULED)
            throw new TournamentRulesViolationException("Only a scheduled match can get another time");
        MatchUtil.checkDate(match.getTournament(), request.startTime());
        match.setStartTime(request.startTime());
        checkNoClash(match);
        return matchMapper.toResponse(match);
    }

    /**
     * For editors and scorers. Completing a match also sets its result; completing
     * it again corrects the result.
     */
    @Transactional
    public MatchResponse updateStatus(Long matchId, MatchStatusRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        Tournaments tournament = match.getTournament();
        permission.checkCanScore(tournament);
        MatchUtil.checkNotFinished(tournament);

        MatchStatus status = request.status();
        MatchStatus current = match.getStatus();
        MatchResult result = request.result() == null && status == MatchStatus.COMPLETED && match.getScore() != null
                ? match.getScore().result()
                : request.result();
        if (match.getFixture().getStage() == FixtureStage.LEAGUE
                && (status != current || result != match.getResult()))
            fixtureQueries.checkLeagueOpen(tournament);
        if (status != current) {
            if (!current.canBecome(status))
                throw new TournamentRulesViolationException("A " + current.name().toLowerCase() + " match can't become "
                        + status.name().toLowerCase());
            if (status == MatchStatus.LIVE && tournament.getTournamentStatus() != TournamentStatus.LIVE)
                throw new TournamentRulesViolationException("Make the tournament live before starting a match");
            if (status == MatchStatus.LIVE && (match.getTeamA() == null || match.getTeamB() == null))
                throw new TournamentRulesViolationException("Both teams must be decided before this match starts");
            // Its teams can be changed once it's scheduled, but its events belong to these
            // ones.
            if (status == MatchStatus.SCHEDULED && match.getScore() != null)
                throw new TournamentRulesViolationException(
                        "This match has a score. Undo its events before scheduling it again");
            // Another match may have taken this time since it was cancelled.
            if (current == MatchStatus.CANCELLED)
                checkNoClash(match);
            match.setStatus(status);
        }
        MatchUtil.checkResult(match, status, result);
        match.setResult(result);
        sendWinnerOn(match);
        MatchResponse response = matchMapper.toResponse(match);
        live.publishEvent(LiveMessage.status(response));
        return response;
    }

    @Transactional
    public void deleteMatch(Long matchId) {
        TournamentMatch match = lockedMatch(matchId);
        checkEditable(match.getTournament());
        if (match.getStatus() == MatchStatus.LIVE || match.getStatus() == MatchStatus.COMPLETED)
            throw new TournamentRulesViolationException("This match has been played, so it can't be deleted");
        if (match.getNextMatch() != null || matchRepo.existsByNextMatch_Id(matchId))
            throw MatchUtil.inBracket();
        matchRepo.delete(match);
    }

    /**
     * Puts the winner in the next match, or takes back the one put there before,
     * unless that match has started.
     */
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

    private Long idOf(TournamentTeams team) {
        return team == null ? null : team.getId();
    }

    /**
     * A place that an earlier match decides can only be filled by hand if that
     * match is cancelled.
     */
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

    private void fill(TournamentMatch match, MatchRequest request) {
        Tournaments tournament = match.getTournament();
        TournamentTeams teamA = team(tournament, request.teamAId());
        TournamentTeams teamB = team(tournament, request.teamBId());
        MatchUtil.checkDate(tournament, request.startTime());
        checkPlace(match, MatchSlot.A, teamA);
        checkPlace(match, MatchSlot.B, teamB);

        matchMapper.updateMatch(request, teamA, teamB, match);
        MatchUtil.checkTeams(match);
        checkNoClash(match);
    }

    private TournamentTeams team(Tournaments tournament, Long tournamentTeamId) {
        return tournamentTeamId == null ? null
                : tournamentTeamRepo.findByIdAndTournament_Id(tournamentTeamId, tournament.getId())
                        .orElseThrow(MatchUtil::notInTournament);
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
        checkEditable(tournament);
        return tournament;
    }

    private void checkEditable(Tournaments tournament) {
        permission.checkCanEdit(tournament);
        MatchUtil.checkNotFinished(tournament);
    }

    private Fixture fixture(Tournaments tournament, Long fixtureId) {
        return fixtureRepo.findByIdAndTournament_Id(fixtureId, tournament.getId())
                .orElseThrow(FixtureNotFoundException::new);
    }

    /**
     * Locks its tournament, then the match, whose score changes without locking the
     * tournament.
     */
    private TournamentMatch lockedMatch(Long matchId) {
        tournamentRepo.findByMatchForUpdate(matchId).orElseThrow(MatchNotFoundException::new);
        return matchRepo.findByIdForUpdate(matchId).orElseThrow(MatchNotFoundException::new);
    }
}
