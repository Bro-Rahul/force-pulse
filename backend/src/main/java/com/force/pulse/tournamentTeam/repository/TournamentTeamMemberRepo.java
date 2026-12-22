package com.force.pulse.tournamentTeam.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournaments.model.TournamentStatus;

public interface TournamentTeamMemberRepo extends JpaRepository<TournamentTeamMember, Long> {

    /** Everyone entered in the category, with any team. */
    @EntityGraph(attributePaths = { "player", "invitedPlayer" })
    List<TournamentTeamMember> findByTournamentTeam_TournamentCategory_Id(Long categoryId);

    List<TournamentTeamMember> findByInvitedPlayer_Id(Long invitedPlayerId);

    boolean existsByInvitedPlayer_IdAndTournamentTeam_Tournament_TournamentStatusNot(Long invitedPlayerId,
            TournamentStatus status);
}
