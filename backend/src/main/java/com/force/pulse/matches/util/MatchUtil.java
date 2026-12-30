package com.force.pulse.matches.util;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;

/** Rules for fixtures and matches that need nothing but the objects themselves. */
public final class MatchUtil {

    private MatchUtil() {
    }

    public static void checkNotFinished(Tournaments tournament) {
        if (tournament.isFinished() || tournament.getTournamentStatus() == TournamentStatus.DELETED)
            throw new TournamentRulesViolationException(
                    "This tournament has finished, so its matches can't be changed");
    }

    public static void checkTeams(TournamentMatch match) {
        TournamentTeams teamA = match.getTeamA();
        TournamentTeams teamB = match.getTeamB();
        if (match.getFixture().getStage() == FixtureStage.LEAGUE && (teamA == null || teamB == null))
            throw new TournamentRulesViolationException("Choose both teams of every league match");
        if (teamA != null && teamB != null && teamA.getId().equals(teamB.getId()))
            throw new TournamentRulesViolationException("Choose two different teams");
    }

    public static void checkDate(Tournaments tournament, LocalDateTime startTime) {
        if (startTime == null)
            return;
        LocalDate date = startTime.toLocalDate();
        if (tournament.getStartDate() != null && date.isBefore(tournament.getStartDate().toLocalDate())
                || tournament.getEndDate() != null && date.isAfter(tournament.getEndDate().toLocalDate()))
            throw new TournamentRulesViolationException("The match must be within the tournament's dates");
    }

    public static void checkResult(TournamentMatch match, MatchStatus status, MatchResult result) {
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

    public static TournamentRulesViolationException inBracket() {
        return new TournamentRulesViolationException(
                "This is part of a knockout bracket, so it can't be deleted alone. Save the whole knockout again");
    }

    public static TeamsNotFoundException notInTournament() {
        return new TeamsNotFoundException("This team isn't in the tournament");
    }
}
