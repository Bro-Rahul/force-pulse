package com.force.pulse.tournamentAccess.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentAccess.model.TournamentAccessControl;

public interface TournamentAccessControlRepo extends JpaRepository<TournamentAccessControl, Long> {

    // All users who can manage a tournament
    List<TournamentAccessControl> findByTournament_Id(Long tournamentId);

    // All tournaments a user can manage
    List<TournamentAccessControl> findByUser_Id(Long userId);

    // Access of one user on one tournament
    Optional<TournamentAccessControl> findByTournament_IdAndUser_Id(Long tournamentId, Long userId);

}
