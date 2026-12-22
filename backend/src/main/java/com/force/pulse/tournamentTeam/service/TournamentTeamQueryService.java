package com.force.pulse.tournamentTeam.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentTeam.dto.TournamentEntryResponse;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamQueryService {

    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentRepo tournamentRepo;
    private final TournamentPermissionManager permissionManager;

    @Transactional(readOnly = true)
    public ResponseEntity<List<TournamentEntryResponse>> listTeamEntries(Long teamId) {
        return ResponseEntity.ok(tournamentTeamRepo
                .findByTeam_IdAndTournament_TournamentStatusNotOrderById(teamId, TournamentStatus.DELETED).stream()
                .map(this::toResponse).toList());
    }

    /** For the organiser's page. */
    @Transactional(readOnly = true)
    public ResponseEntity<List<TournamentEntryResponse>> listTournamentEntries(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        if (!permissionManager.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only this tournament's managers can see its teams");
        return ResponseEntity.ok(tournamentTeamRepo.findByTournament_IdOrderById(tournament.getId()).stream()
                .map(this::toResponse).toList());
    }

    private TournamentEntryResponse toResponse(TournamentTeams entry) {
        var category = entry.getTournamentCategory();
        var players = entry.getMembers().stream()
                .map(member -> new TournamentEntryResponse.Player(
                        member.getPlayer() == null ? null : member.getPlayer().getId(),
                        member.getInvitedPlayer() == null ? null : member.getInvitedPlayer().getId(),
                        member.playerName(),
                        member.getRole() == null ? null : member.getRole().getName()))
                .toList();
        return new TournamentEntryResponse(entry.getId(), entry.getTournament().getId(),
                entry.getTournament().getName(), category.getId(), category.getSelectedSports(),
                category.getDivisionName(), entry.getTeam().getName(), entry.getTeam().getBanner(), players);
    }
}
