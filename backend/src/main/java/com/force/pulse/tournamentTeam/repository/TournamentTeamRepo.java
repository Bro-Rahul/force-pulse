package com.force.pulse.tournamentTeam.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.TournamentStatus;

public interface TournamentTeamRepo extends JpaRepository<TournamentTeams, Long> {

    @Query("SELECT e.id FROM TournamentTeams e WHERE e.joinCode = :joinCode")
    Optional<Long> findIdByJoinCode(@Param("joinCode") String joinCode);

    boolean existsByTournament_IdAndTeam_Id(Long tournamentId, Long teamId);

    boolean existsByTournament_IdAndNameIgnoreCase(Long tournamentId, String name);

    boolean existsByTournament_IdAndNameIgnoreCaseAndIdNot(Long tournamentId, String name, Long id);

    boolean existsByBanner(String banner);

    long countByTournament_Id(Long tournamentId);

    @EntityGraph(attributePaths = "tournament")
    List<TournamentTeams> findByTeam_IdAndTournament_TournamentStatusNotOrderById(Long teamId,
            TournamentStatus status);

    @EntityGraph(attributePaths = { "tournament", "group" })
    List<TournamentTeams> findByTournament_IdOrderById(Long tournamentId);

    /** Those the user plays for, or whose club team they run. The newest tournament team comes first. */
    @EntityGraph(attributePaths = "tournament")
    @Query("""
            SELECT e FROM TournamentTeams e
            LEFT JOIN e.team t
            WHERE e.tournament.tournamentStatus <> :hidden
              AND (t.teamAdmin.id = :userId
                   OR EXISTS (SELECT m.id FROM TournamentTeamMember m WHERE m.tournamentTeam = e AND m.player.id = :userId))
            ORDER BY e.id DESC
            """)
    List<TournamentTeams> findForUser(@Param("userId") Long userId, @Param("hidden") TournamentStatus hidden);

    Optional<TournamentTeams> findByIdAndTournament_Id(Long id, Long tournamentId);
}
