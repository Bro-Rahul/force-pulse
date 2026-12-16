package com.force.pulse.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.models.tournaments.TournamentAccessControl;

public interface TournamentAccessControlRepo extends JpaRepository<TournamentAccessControl, Long> {
    Optional<TournamentAccessControl> findByTournament_Id(Long id);

}
