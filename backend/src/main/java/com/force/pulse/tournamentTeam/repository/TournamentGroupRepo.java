package com.force.pulse.tournamentTeam.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentTeam.model.TournamentGroup;

public interface TournamentGroupRepo extends JpaRepository<TournamentGroup, Long> {

    void deleteByTournament_Id(Long tournamentId);
}
