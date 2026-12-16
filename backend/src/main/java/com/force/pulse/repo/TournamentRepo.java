package com.force.pulse.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.tournaments.TournamentBaseDetails;
import com.force.pulse.models.tournaments.Tournaments;

public interface TournamentRepo extends JpaRepository<Tournaments, Long> {

    @Query("""
                SELECT new com.force.pulse.dto.tournaments.TournamentBaseDetails(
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

}
