package com.force.pulse.tournamentTeam.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.tournamentTeam.model.TournamentTeamMember;

public interface TournamentTeamMemberRepo extends JpaRepository<TournamentTeamMember, Long> {

    long deleteByTournamentTeam_IdAndPlayer_Id(Long teamId, Long userId);

}
