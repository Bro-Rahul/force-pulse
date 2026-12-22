package com.force.pulse.teams.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.teams.dto.TeamDetailsResponse;
import com.force.pulse.teams.model.Teams;

public interface TeamsRepo extends JpaRepository<Teams, Long> {
    boolean existsByName(String teamName);

    Optional<Teams> findByInviteToken(String inviteToken);

    boolean existsBySlug(String slug);

    Optional<Teams> findBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    @Query("""
            SELECT new com.force.pulse.teams.dto.TeamDetailsResponse(
                t.id,
                t.slug,
                t.banner,
                t.name,
                t.teamBio,
                t.address,
                admin.username,
                admin.id,
                t.sport
            )
            FROM TeamMembers tp
            JOIN tp.team t
            LEFT JOIN t.teamAdmin admin
            WHERE tp.player.id = :userId
            ORDER BY t.sport, t.name
            """)
    List<TeamDetailsResponse> listTeamsForPlayer(@Param("userId") Long userId);
}
