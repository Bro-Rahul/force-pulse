package com.force.pulse.matches.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.FixtureStage;

public interface FixtureRepo extends JpaRepository<Fixture, Long> {

    List<Fixture> findByTournament_IdOrderById(Long tournamentId);

    Optional<Fixture> findByIdAndTournament_Id(Long id, Long tournamentId);

    boolean existsByTournament_IdAndNameIgnoreCase(Long tournamentId, String name);

    boolean existsByTournament_IdAndNameIgnoreCaseAndIdNot(Long tournamentId, String name, Long id);

    boolean existsByTournament_IdAndStage(Long tournamentId, FixtureStage stage);

    /** Deletes a whole stage. Its matches have to go first. */
    @Modifying(flushAutomatically = true)
    @Query("DELETE FROM Fixture f WHERE f.tournament.id = :tournamentId AND f.stage = :stage")
    void deleteStage(@Param("tournamentId") Long tournamentId, @Param("stage") FixtureStage stage);
}
