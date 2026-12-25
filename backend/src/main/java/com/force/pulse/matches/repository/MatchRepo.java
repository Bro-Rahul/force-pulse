package com.force.pulse.matches.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;

public interface MatchRepo extends JpaRepository<TournamentMatch, Long> {

    @EntityGraph(attributePaths = { "teamA", "teamB" })
    @Query("SELECT m FROM TournamentMatch m WHERE m.tournament.id = :tournamentId ORDER BY m.startTime NULLS LAST, m.id")
    List<TournamentMatch> findInPlayingOrder(@Param("tournamentId") Long tournamentId);

    boolean existsByTournament_IdAndStatus(Long tournamentId, MatchStatus status);

    boolean existsByFixture_IdAndStatusIn(Long fixtureId, List<MatchStatus> statuses);

    void deleteByFixture_Id(Long fixtureId);

    @Query("SELECT COUNT(m) > 0 FROM TournamentMatch m WHERE m.teamA.id = :teamId OR m.teamB.id = :teamId")
    boolean existsByTeam(@Param("teamId") Long tournamentTeamId);

    /** Matches at exactly this time, apart from cancelled ones, that either team is in. */
    @EntityGraph(attributePaths = { "teamA", "teamB" })
    @Query("""
            SELECT m FROM TournamentMatch m
            WHERE m.startTime = :startTime AND m.status <> CANCELLED
            AND (m.teamA.id IN :teamIds OR m.teamB.id IN :teamIds)
            """)
    List<TournamentMatch> findClashes(@Param("startTime") LocalDateTime startTime,
            @Param("teamIds") List<Long> teamIds);
}
