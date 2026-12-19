package com.force.pulse.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.models.tournaments.TournamentCategoryAndTeams;

public interface TournamentCategoryAndTeamRepo extends JpaRepository<TournamentCategoryAndTeams, Long> {

}
