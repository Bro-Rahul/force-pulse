package com.force.pulse.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.tournamentCategories.TournamentCategoryResponse;
import com.force.pulse.models.tournaments.TournamentCategory;

public interface TournamentCategoryRepo extends JpaRepository<TournamentCategory, Long> {

    @Query("""
                SELECT new com.force.pulse.dto.tournamentCategories.TournamentCategoryResponse(
                    tm.id,
                    tm.selectedSports,
                    tm.format,
                    tm.divisionName,
                    tm.ageFormat,
                    tm.genderFormat,
                    tm.totalTeams,
                    tm.playersPerTeam,
                    tm.substitutesAllow,
                    tm.tournament.id,
                    tm.additionalDetails
                )
                FROM TournamentCategory tm
                WHERE tm.tournament.id = :id
            """)
    List<TournamentCategoryResponse> findAllTournamentCategoriesByTournamentId(@Param("id") Long id);
}
