package com.force.pulse.tournamentTeam.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentTeam.model.TournamentTeamMember;

public interface TournamentTeamMemberRepo extends JpaRepository<TournamentTeamMember, Long> {

    /** Everyone entered in the tournament, with any team. */
    @EntityGraph(attributePaths = "player")
    List<TournamentTeamMember> findByTournament_Id(Long tournamentId);

    List<TournamentTeamMember> findByInvitedPlayer_Id(Long invitedPlayerId);

    boolean existsByIdAndTournamentTeam_Id(Long id, Long tournamentTeamId);

    boolean existsByTournament_IdAndPlayer_Id(Long tournamentId, Long playerId);
}
