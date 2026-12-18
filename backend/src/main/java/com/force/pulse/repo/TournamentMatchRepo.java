package com.force.pulse.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.tournamentMatches.TournamentMatchResponse;
import com.force.pulse.models.tournaments.TournamentMatches;

public interface TournamentMatchRepo extends JpaRepository<TournamentMatches, Long> {

    @Query("""
                SELECT new com.force.pulse.dto.tournamentMatches.TournamentMatchResponse(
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
                FROM TournamentMatches tm
                WHERE tm.tournament.id = :id
            """)
    List<TournamentMatchResponse> findAllTournamentMatchesByTournamentId(@Param("id") Long id);
}
