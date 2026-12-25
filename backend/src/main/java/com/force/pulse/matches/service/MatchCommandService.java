package com.force.pulse.matches.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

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
import com.force.pulse.matches.exception.FixtureNotFoundException;
import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.matches.repository.FixtureRepo;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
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

    private final MatchQueryService queryService;
    private final TournamentRepo tournamentRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentPermissionManager permissions;
    private final FixtureRepo fixtureRepo;
    private final MatchRepo matchRepo;

    @Transactional
    public ResponseEntity<FixtureResponse> createFixture(String slug, FixtureRequest request) {
        Tournaments tournament = editableTournament(slug);
        String name = request.name().trim();
        if (fixtureRepo.existsByTournament_IdAndNameIgnoreCase(tournament.getId(), name))
            throw nameTaken(name);
        Fixture fixture = fixtureRepo.save(new Fixture(tournament, name));
        return ResponseEntity.status(201).body(new FixtureResponse(fixture.getId(), fixture.getName(), List.of()));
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
        matchRepo.deleteByFixture_Id(fixtureId);
        fixtureRepo.delete(fixture);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<MatchResponse> createMatch(String slug, Long fixtureId, MatchRequest request) {
        TournamentMatch match = new TournamentMatch(fixture(editableTournament(slug), fixtureId));
        fill(match, request);
        return ResponseEntity.status(201).body(queryService.toResponse(matchRepo.save(match)));
    }

    /** Changes the teams, time or venue, until the match starts. */
    @Transactional
    public ResponseEntity<MatchResponse> updateMatch(Long matchId, MatchRequest request) {
        TournamentMatch match = lockedMatch(matchId);
        checkCanEdit(match.getTournament());
        if (match.getStatus() != MatchStatus.SCHEDULED)
            throw new TournamentRulesViolationException("Only a scheduled match can be changed");
        fill(match, request);
        return ResponseEntity.ok(queryService.toResponse(match));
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
        if (status != current) {
            if (!current.canBecome(status))
                throw new TournamentRulesViolationException("A " + current.name().toLowerCase() + " match can't become "
                        + status.name().toLowerCase());
            if (status == MatchStatus.LIVE && tournament.getTournamentStatus() != TournamentStatus.LIVE)
                throw new TournamentRulesViolationException("Make the tournament live before starting a match");
            // Another match may have taken this time since it was cancelled.
            if (current == MatchStatus.CANCELLED)
                checkNoClash(match);
            match.setStatus(status);
        }
        checkResult(tournament, status, request.result());
        match.setResult(request.result());
        return ResponseEntity.ok(queryService.toResponse(match));
    }

    @Transactional
    public ResponseEntity<Void> deleteMatch(Long matchId) {
        TournamentMatch match = lockedMatch(matchId);
        checkCanEdit(match.getTournament());
        if (match.getStatus() == MatchStatus.LIVE || match.getStatus() == MatchStatus.COMPLETED)
            throw new TournamentRulesViolationException("This match has been played, so it can't be deleted");
        matchRepo.delete(match);
        return ResponseEntity.noContent().build();
    }

    private void checkResult(Tournaments tournament, MatchStatus status, MatchResult result) {
        if (status != MatchStatus.COMPLETED) {
            if (result != null)
                throw new TournamentRulesViolationException("Only a completed match has a result");
            return;
        }
        if (result == null)
            throw new TournamentRulesViolationException("Choose who won, or a draw");
        if (result != MatchResult.DRAW)
            return;
        if (tournament.getFormat() == SportFormates.KNOCKOUT)
            throw new TournamentRulesViolationException("A knockout match needs a winner");
        if (tournament.getSport() == AvailableSports.BADMINTON || tournament.getSport() == AvailableSports.PICKLEBALL)
            throw new TournamentRulesViolationException("A " + tournament.getSport().name().toLowerCase()
                    + " match can't be a draw");
    }

    private void fill(TournamentMatch match, MatchRequest request) {
        if (request.teamAId().equals(request.teamBId()))
            throw new TournamentRulesViolationException("Choose two different teams");
        Tournaments tournament = match.getTournament();
        TournamentTeams teamA = team(tournament, request.teamAId());
        TournamentTeams teamB = team(tournament, request.teamBId());
        checkDate(tournament, request.startTime());

        match.setTeamA(teamA);
        match.setTeamB(teamB);
        match.setStartTime(request.startTime());
        match.setVenue(request.venue() == null || request.venue().isBlank() ? null : request.venue().trim());
        checkNoClash(match);
    }

    private TournamentTeams team(Tournaments tournament, Long tournamentTeamId) {
        return tournamentTeamRepo.findByIdAndTournament_Id(tournamentTeamId, tournament.getId())
                .orElseThrow(() -> new TeamsNotFoundException("This team isn't in the tournament"));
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
        List<Long> teamIds = List.of(match.getTeamA().getId(), match.getTeamB().getId());
        matchRepo.findClashes(match.getStartTime(), teamIds).stream()
                .filter(other -> !other.getId().equals(match.getId()))
                .findFirst()
                .ifPresent(other -> {
                    TournamentTeams busy = teamIds.contains(other.getTeamA().getId()) ? other.getTeamA()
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

    /** Locks its tournament before reading the match. */
    private TournamentMatch lockedMatch(Long matchId) {
        tournamentRepo.findByMatchForUpdate(matchId).orElseThrow(MatchNotFoundException::new);
        return matchRepo.findById(matchId).orElseThrow(MatchNotFoundException::new);
    }

    private TournamentRulesViolationException nameTaken(String name) {
        return new TournamentRulesViolationException("This tournament already has a fixture called " + name);
    }
}
