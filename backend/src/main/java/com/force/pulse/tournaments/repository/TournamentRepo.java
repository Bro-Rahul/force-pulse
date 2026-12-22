package com.force.pulse.tournaments.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse;
import com.force.pulse.tournaments.model.Tournaments;

public interface TournamentRepo extends JpaRepository<Tournaments, Long> {

    Optional<Tournaments> findBySlug(String slug);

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
                t.termsAndConditions,
                t.organiserName,
                t.organiserPhone
            )
            FROM Tournaments t
            WHERE t.slug = :slug
            """)
    Optional<TournamentBaseDetails> findTournamentBaseDetailBySlug(@Param("slug") String slug);

    // Public page: drafts and deleted tournaments are not returned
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
                t.termsAndConditions,
                t.organiserName,
                t.organiserPhone
            )
            FROM Tournaments t
            WHERE t.slug = :slug
            AND t.tournamentStatus = LIVE
            """)
    Optional<TournamentBaseDetails> findLiveTournamentBySlug(@Param("slug") String slug);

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
                t.organiserName,
                t.organiserPhone
            )
            FROM Tournaments t
            WHERE t.tournamentStatus = LIVE
            """)
    List<TournamentDetailsResponse> listAllTournamentAvailable();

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
                t.organiserName,
                t.organiserPhone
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
               t.acceptRegistrations,
               t.tournamentStatus
            )
            FROM Tournaments t
            WHERE t.slug = :slug
            """)
    Optional<TournamentPublicControlResponse> getTournamentPublicDetail(@Param("slug") String slug);

}
