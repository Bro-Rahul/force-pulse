package com.force.pulse.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.tournaments.general.TournamentDetailsResponse;
import com.force.pulse.dto.tournaments.organize.TournamentBaseDetails;
import com.force.pulse.models.tournaments.Tournaments;

public interface TournamentRepo extends JpaRepository<Tournaments, Long> {

    @Query("""
            SELECT new com.force.pulse.dto.tournaments.organize.TournamentBaseDetails(
                t.name,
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
            WHERE t.id = :id
                """)
    Optional<TournamentBaseDetails> findBaseDetails(@Param("id") Long id);

    @Query("""
            SELECT new com.force.pulse.dto.tournaments.general.TournamentDetailsResponse(
                t.name,
                t.description,
                t.slug,
                t.banner,
                t.tournamentStatus,
                t.startDate,
                t.endDate,
                t.city,
                t.venue
            )
            FROM Tournaments t
            WHERE t.tournamentStatus = LIVE
            """)
    List<TournamentDetailsResponse> listAllTournamentAvailable();

    @Query("""
            SELECT new com.force.pulse.dto.tournaments.general.TournamentDetailsResponse(
                t.name,
                t.description,
                t.slug,
                t.banner,
                t.tournamentStatus,
                t.startDate,
                t.endDate,
                t.city,
                t.venue
            )
            FROM TournamentAccessControl ac
            JOIN ac.tournament t
            WHERE ac.user.id = :userId
            """)
    List<TournamentDetailsResponse> listAllTournamentsManagedByUser(
            @Param("userId") Long userId);

}
