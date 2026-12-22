package com.force.pulse.teams.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.teams.model.InvitedPlayer;

public interface InvitedPlayerRepo extends JpaRepository<InvitedPlayer, Long> {

    Optional<InvitedPlayer> findByInviteToken(String inviteToken);

    Optional<InvitedPlayer> findByTeam_IdAndPhoneNumber(Long teamId, String phoneNumber);

    Optional<InvitedPlayer> findByIdAndTeam_Id(Long id, Long teamId);

    @EntityGraph(attributePaths = "role")
    List<InvitedPlayer> findByTeam_IdOrderById(Long teamId);
}
