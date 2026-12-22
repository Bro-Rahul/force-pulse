package com.force.pulse.tournamentCategory.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournamentCategory.model.TournamentCategory;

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
            """)
    List<TournamentCategoryResponse> findAllTournamentCategoriesByTournamentSlug(@Param("slug") String slug);
}
