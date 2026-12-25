package com.force.pulse.tournamentAccess.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentAccess.model.TournamentAccessControl;

public interface TournamentAccessControlRepo extends JpaRepository<TournamentAccessControl, Long> {

    // All users who can manage a tournament
    List<TournamentAccessControl> findByTournament_Slug(String slug);

    // The same with their user details, the organiser first
    @EntityGraph(attributePaths = "user")
    List<TournamentAccessControl> findByTournament_IdOrderById(Long tournamentId);

    // All tournaments a user can manage
    List<TournamentAccessControl> findByUser_Id(Long userId);

    // Access of one user on one tournament
    Optional<TournamentAccessControl> findByTournament_IdAndUser_Id(Long tournamentId, Long userId);

    Optional<TournamentAccessControl> findByTournament_SlugAndUser_Id(String slug, Long userId);

    void deleteByTournament_SlugAndUser_Id(String slug, Long userId);
}
