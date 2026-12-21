package com.force.pulse.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.teams.TeamDetailsResponse;
import com.force.pulse.models.teams.Teams;

public interface TeamsRepo extends JpaRepository<Teams, Long> {
    boolean existsByName(String teamName);

    boolean existsBySlug(String slug);

    Optional<Teams> findBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query("""
            SELECT new com.force.pulse.dto.teams.TeamDetailsResponse(
                t.id,
                t.slug,
                t.banner,
                t.name,
                t.teamBio,
                t.address,
                admin.username,
                admin.id
            )
            FROM TeamsAndPlayers tp
            JOIN tp.team t
            LEFT JOIN t.teamAdmin admin
            WHERE tp.player.id = :userId
            ORDER BY t.name
            """)
    List<TeamDetailsResponse> listTeamsForPlayer(@Param("userId") Long userId);
}
