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
                    tm.slug,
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
    @Query("SELECT c FROM TournamentCategory c WHERE c.tournament.slug = :slug AND c.slug = :categorySlug")
    Optional<TournamentCategory> findBySlugsForUpdate(@Param("slug") String slug,
            @Param("categorySlug") String categorySlug);

    boolean existsByTournament_Id(Long tournamentId);

    boolean existsByTournament_IdAndDivisionName(Long tournamentId, String divisionName);

    @Query("""
                SELECT new com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse(
                    tm.id,
                    tm.slug,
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
                AND tm.slug = :categorySlug
            """)

    Optional<TournamentCategoryResponse> findTournamentCategoryDetailBySlug(@Param("slug") String slug,
            @Param("categorySlug") String categorySlug);

    @Query("""
                SELECT new com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse(
                    tm.id,
                    tm.slug,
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
                AND tm.slug = :categorySlug
                AND tm.tournament.tournamentStatus = LIVE
            """)
    Optional<TournamentCategoryResponse> findLiveTournamentCategoryDetailBySlug(@Param("slug") String slug,
            @Param("categorySlug") String categorySlug);

    // A category slug is only unique within its tournament, so always look it
    // up together with the tournament.
    Optional<TournamentCategory> findByTournament_SlugAndSlug(String tournamentSlug, String categorySlug);

    boolean existsByTournament_IdAndSlug(Long tournamentId, String slug);

    boolean existsByTournament_IdAndSlugAndIdNot(Long tournamentId, String slug, Long id);
}
