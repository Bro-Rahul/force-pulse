package com.force.pulse.teams.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.teams.model.TeamMembers;

public interface TeamMembersRepo extends JpaRepository<TeamMembers, Long> {

    Optional<TeamMembers> findByTeam_IdAndPlayer_Id(Long teamId, Long userId);

    Optional<TeamMembers> findByTeam_IdAndPlayer_Email(Long teamId,String email);

    long deleteByTeam_IdAndPlayer_Id(Long teamId, Long userId);

    @EntityGraph(attributePaths = { "player", "role" })
    List<TeamMembers> findByTeam_Id(Long teamId);
}
