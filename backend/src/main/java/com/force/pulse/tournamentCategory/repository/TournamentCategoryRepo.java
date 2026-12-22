package com.force.pulse.tournamentCategory.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.model.TournamentCategory;

import jakarta.persistence.LockModeType;

public interface TournamentCategoryRepo extends JpaRepository<TournamentCategory, Long> {

    @Query("""
                SELECT new com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse(
                    tm.id,
                    tm.selectedSports,
                    tm.format,
                    tm.divisionName,
                    tm.ageFormat,
                    tm.genderFormat,
                    tm.totalTeams,
                    tm.playersPerTeam,
                    tm.substitutesAllow,
                    tm.tournament.slug,
                    tm.additionalDetails
                )
                FROM TournamentCategory tm
                WHERE tm.tournament.slug = :slug
                ORDER BY tm.id
            """)
    List<TournamentCategoryResponse> findAllTournamentCategoriesByTournamentSlug(@Param("slug") String slug);

    /** Locks the category until the transaction ends. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM TournamentCategory c WHERE c.id = :id")
    Optional<TournamentCategory> findByIdForUpdate(@Param("id") Long id);

    boolean existsByTournament_Id(Long tournamentId);

    /** Finds a category only if it belongs to that tournament. */
    Optional<TournamentCategory> findByIdAndTournament_Id(Long id, Long tournamentId);
}
