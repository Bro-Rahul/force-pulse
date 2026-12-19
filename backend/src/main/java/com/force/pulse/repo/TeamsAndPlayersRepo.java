package com.force.pulse.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.models.teams.TeamsAndPlayers;

public interface TeamsAndPlayersRepo extends JpaRepository<TeamsAndPlayers, Long> {

    Optional<TeamsAndPlayers> findByTeam_IdAndPlayer_Id(Long teamId, Long userId);

    long deleteByTeam_IdAndPlayer_Id(Long teamId, Long userId);

    @EntityGraph(attributePaths = "player")
    List<TeamsAndPlayers> findByTeam_Id(Long teamId);
}
