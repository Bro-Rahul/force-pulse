package com.force.pulse.tournamentTeam.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.TournamentStatus;

public interface TournamentTeamRepo extends JpaRepository<TournamentTeams, Long> {

    boolean existsByTournamentCategoryIdAndTeamId(Long tournamentCategoryId, Long teamId);

    boolean existsByTeam_Id(Long teamId);

    long countByTournamentCategory_Id(Long tournamentCategoryId);

    @EntityGraph(attributePaths = { "tournament", "tournamentCategory", "team" })
    List<TournamentTeams> findByTeam_IdAndTournament_TournamentStatusNotOrderById(Long teamId,
            TournamentStatus status);

    @EntityGraph(attributePaths = { "tournament", "tournamentCategory", "team" })
    List<TournamentTeams> findByTournament_IdOrderById(Long tournamentId);
}
