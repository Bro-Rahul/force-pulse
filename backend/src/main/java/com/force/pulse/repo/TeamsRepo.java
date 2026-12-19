package com.force.pulse.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.models.teams.Teams;

public interface TeamsRepo extends JpaRepository<Teams, Long> {
    boolean existsByName(String teamName);
}
