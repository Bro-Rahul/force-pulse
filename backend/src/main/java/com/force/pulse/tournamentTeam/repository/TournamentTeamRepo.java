package com.force.pulse.tournamentTeam.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentTeam.model.TournamentTeams;

public interface TournamentTeamRepo extends JpaRepository<TournamentTeams, Long> {

    boolean existsByTournamentCategoryIdAndTeamId(Long tournamentCategoryId, Long teamId);
}
