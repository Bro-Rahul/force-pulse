package com.force.pulse.matches.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;
import com.force.pulse.scoreBoard.model.Scoreboard;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.Tournaments;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One match between two of a tournament's teams. It belongs to a fixture. */
@Entity
@Table(name = "matches")
@Getter
@Setter
@NoArgsConstructor
public class TournamentMatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fixture_id", nullable = false)
    private Fixture fixture;

    /**
     * Same as the fixture's, so the database can check that both teams are in this
     * tournament.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    /** Null while a knockout place is to be decided, like team B. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_a_id")
    private TournamentTeams teamA;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_b_id")
    private TournamentTeams teamB;

    /** Null until it is decided. */
    private LocalDateTime startTime;

    /** Null means the tournament's venue. */
    private String venue;

    @Enumerated(EnumType.STRING)
    @Column(name = "match_status", nullable = false, length = 20)
    private MatchStatus status = MatchStatus.SCHEDULED;

    /** Set when the match is completed, and only then. */
    @Enumerated(EnumType.STRING)
    @Column(name = "match_result", length = 20)
    private MatchResult result;

    /**
     * Worked out from the match's events, and only changed with them. Null while it
     * has none.
     */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Scoreboard score;

    /**
     * Order within a knockout round, from the top of the bracket. Null for other
     * matches.
     */
    private Integer bracketPosition;

    /**
     * The knockout match the winner goes on to. Null for the final and for league
     * matches.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "next_match_id")
    private TournamentMatch nextMatch;

    /** The winner's place in the next match. */
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private MatchSlot nextMatchSlot;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    /** Null for a draw, or until the match is completed. */
    public TournamentTeams getWinner() {
        if (result == null)
            return null;
        return switch (result) {
            case TEAM_A_WON -> teamA;
            case TEAM_B_WON -> teamB;
            case DRAW -> null;
        };
    }

    public TournamentTeams getTeam(MatchSlot slot) {
        return slot == MatchSlot.A ? teamA : teamB;
    }

    public void setTeam(MatchSlot slot, TournamentTeams team) {
        if (slot == MatchSlot.A)
            teamA = team;
        else
            teamB = team;
    }

    public TournamentMatch(Fixture fixture) {
        this.fixture = fixture;
        this.tournament = fixture.getTournament();
    }
}
