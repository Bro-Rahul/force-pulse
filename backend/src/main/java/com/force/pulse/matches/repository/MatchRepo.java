package com.force.pulse.matches.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.matches.model.FixtureStage;
import com.force.pulse.matches.model.MatchSlot;
import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.model.TournamentMatch;

import jakarta.persistence.LockModeType;

public interface MatchRepo extends JpaRepository<TournamentMatch, Long> {

    /** Locks the match until the transaction ends, so its score and status can't overwrite each other. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM TournamentMatch m WHERE m.id = :id")
    Optional<TournamentMatch> findByIdForUpdate(@Param("id") Long matchId);

    @EntityGraph(attributePaths = { "teamA", "teamB" })
    @Query("SELECT m FROM TournamentMatch m WHERE m.tournament.id = :tournamentId ORDER BY m.startTime NULLS LAST, m.id")
    List<TournamentMatch> findInPlayingOrder(@Param("tournamentId") Long tournamentId);

    boolean existsByTournament_IdAndStatus(Long tournamentId, MatchStatus status);

    boolean existsByFixture_IdAndStatusIn(Long fixtureId, List<MatchStatus> statuses);

    void deleteByFixture_Id(Long fixtureId);

    boolean existsByTournament_IdAndFixture_StageAndStatusIn(Long tournamentId, FixtureStage stage,
            List<MatchStatus> statuses);

    /** Deletes the matches of a whole stage. */
    @Modifying(flushAutomatically = true)
    @Query("""
            DELETE FROM TournamentMatch m WHERE m.fixture.id IN
            (SELECT f.id FROM Fixture f WHERE f.tournament.id = :tournamentId AND f.stage = :stage)
            """)
    void deleteStage(@Param("tournamentId") Long tournamentId, @Param("stage") FixtureStage stage);

    /** The match whose winner gets this place. */
    Optional<TournamentMatch> findByNextMatch_IdAndNextMatchSlot(Long nextMatchId, MatchSlot slot);

    boolean existsByNextMatch_Id(Long nextMatchId);

    /** Whether winners come into this fixture from another one, or leave it for another one. */
    @Query("""
            SELECT COUNT(m) > 0 FROM TournamentMatch m JOIN m.nextMatch n
            WHERE m.fixture.id = :fixtureId OR n.fixture.id = :fixtureId
            """)
    boolean isInBracket(@Param("fixtureId") Long fixtureId);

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
