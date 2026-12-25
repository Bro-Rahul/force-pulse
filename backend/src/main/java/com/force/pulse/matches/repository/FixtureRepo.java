package com.force.pulse.matches.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.matches.model.Fixture;

public interface FixtureRepo extends JpaRepository<Fixture, Long> {

    List<Fixture> findByTournament_IdOrderById(Long tournamentId);

    Optional<Fixture> findByIdAndTournament_Id(Long id, Long tournamentId);

    boolean existsByTournament_IdAndNameIgnoreCase(Long tournamentId, String name);

    boolean existsByTournament_IdAndNameIgnoreCaseAndIdNot(Long tournamentId, String name, Long id);
}
