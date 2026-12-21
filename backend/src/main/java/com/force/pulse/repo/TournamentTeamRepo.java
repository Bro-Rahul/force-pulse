package com.force.pulse.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.models.tournaments.TournamentTeams;

public interface TournamentTeamRepo extends JpaRepository<TournamentTeams, Long> {

    boolean existsByTournamentCategoryIdAndTeamId(Long tournamentCategoryId, Long teamId);
}
