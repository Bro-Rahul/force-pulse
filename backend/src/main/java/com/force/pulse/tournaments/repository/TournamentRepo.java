package com.force.pulse.tournaments.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse;
import com.force.pulse.tournaments.model.Tournaments;

import jakarta.persistence.LockModeType;

public interface TournamentRepo extends JpaRepository<Tournaments, Long> {

    Optional<Tournaments> findBySlug(String slug);

    /** Locks the tournament until the transaction ends, so its teams can't change meanwhile. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Tournaments t WHERE t.slug = :slug")
    Optional<Tournaments> findBySlugForUpdate(@Param("slug") String slug);

    /** The tournament a tournament team is in, locked like findBySlugForUpdate. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Tournaments t WHERE t.id = (SELECT e.tournament.id FROM TournamentTeams e WHERE e.id = :id)")
    Optional<Tournaments> findByTournamentTeamForUpdate(@Param("id") Long tournamentTeamId);

    /** The tournament a match is in, locked like findBySlugForUpdate. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Tournaments t WHERE t.id = (SELECT m.tournament.id FROM TournamentMatch m WHERE m.id = :id)")
    Optional<Tournaments> findByMatchForUpdate(@Param("id") Long matchId);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query("""
            SELECT new com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails(
                t.name,
                t.banner,
                t.slug,
                t.description,
                t.startDate,
                t.endDate,
                t.city,
                t.venue,
                t.gameRules,
                t.termsAndConditions
            )
            FROM Tournaments t
            WHERE t.slug = :slug
            """)
    Optional<TournamentBaseDetails> findTournamentBaseDetailBySlug(@Param("slug") String slug);

    // Public page: everything except deleted tournaments. A draft is an upcoming one.
    @Query("""
            SELECT t FROM Tournaments t
            WHERE t.slug = :slug
            AND t.tournamentStatus <> DELETED
            """)
    Optional<Tournaments> findPublicTournamentBySlug(@Param("slug") String slug);

    @Query("""
            SELECT new com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse(
                t.id,
                t.name,
                t.description,
                t.slug,
                t.banner,
                t.tournamentStatus,
                t.startDate,
                t.endDate,
                t.city,
                t.venue,
                t.logo,
                t.sport
            )
            FROM Tournaments t
            WHERE t.tournamentStatus <> DELETED
            """)
    List<TournamentDetailsResponse> listPublicTournaments();

    @Query("""
            SELECT new com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse(
                t.id,
                t.name,
                t.description,
                t.slug,
                t.banner,
                t.tournamentStatus,
                t.startDate,
                t.endDate,
                t.city,
                t.venue,
                t.logo,
                t.sport
            )
            FROM TournamentAccessControl ac
            JOIN ac.tournament t
            WHERE ac.user.id = :userId AND t.tournamentStatus <> DELETED
            ORDER BY t.id DESC
            """)
    List<TournamentDetailsResponse> listAllTournamentsManagedByUser(
            @Param("userId") Long userId);

    @Query("""
            SELECT new com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse(
               t.tournamentStatus
            )
            FROM Tournaments t
            WHERE t.slug = :slug
            """)
    Optional<TournamentPublicControlResponse> getTournamentPublicDetail(@Param("slug") String slug);

}
