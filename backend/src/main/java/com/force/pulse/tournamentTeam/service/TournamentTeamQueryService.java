package com.force.pulse.tournamentTeam.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.service.TeamCodes;
import com.force.pulse.tournamentTeam.dto.TournamentEntryResponse;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamQueryService {

    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentRepo tournamentRepo;
    private final TournamentPermissionManager permissionManager;
    private final TeamPermissions teamPermissions;

    @Transactional(readOnly = true)
    public ResponseEntity<List<TournamentEntryResponse>> listTeamEntries(Long teamId) {
        return ResponseEntity.ok(tournamentTeamRepo
                .findByTeam_IdAndTournament_TournamentStatusNotOrderById(teamId, TournamentStatus.DELETED).stream()
                .map(entry -> toResponse(entry, canManage(entry))).toList());
    }

    /** The tournament teams the user plays for or runs. */
    @Transactional(readOnly = true)
    public ResponseEntity<List<TournamentEntryResponse>> listUserEntries(Long userId) {
        return ResponseEntity.ok(tournamentTeamRepo.findForUser(userId, TournamentStatus.DELETED).stream()
                .map(entry -> toResponse(entry, false)).toList());
    }

    /** For the organiser's page. */
    @Transactional(readOnly = true)
    public ResponseEntity<List<TournamentEntryResponse>> listTournamentEntries(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        if (!permissionManager.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only this tournament's managers can see its teams");
        return ResponseEntity.ok(tournamentTeamRepo.findByTournament_IdOrderById(tournament.getId()).stream()
                .map(entry -> toResponse(entry, canManage(entry))).toList());
    }

    /** For the public page. Finished tournaments stay on it. */
    @Transactional(readOnly = true)
    public ResponseEntity<List<TournamentEntryResponse>> listPublicTeams(String slug) {
        return ResponseEntity.ok(tournamentTeamRepo.findByTournament_IdOrderById(publicTournament(slug).getId())
                .stream().map(entry -> toResponse(entry, false)).toList());
    }

    @Transactional(readOnly = true)
    public ResponseEntity<TournamentEntryResponse> getPublicTeam(String slug, Long tournamentTeamId) {
        return ResponseEntity.ok(tournamentTeamRepo
                .findByIdAndTournament_Id(tournamentTeamId, publicTournament(slug).getId()).map(entry -> toResponse(entry, false))
                .orElseThrow(() -> new TeamsNotFoundException("This team isn't in the tournament")));
    }

    /** What someone sees before joining with a code. */
    @Transactional(readOnly = true)
    public ResponseEntity<TournamentEntryResponse> getTeamToJoin(String joinCode) {
        return ResponseEntity.ok(tournamentTeamRepo.findIdByJoinCode(TeamCodes.normalise(joinCode))
                .flatMap(tournamentTeamRepo::findById)
                .filter(entry -> entry.getTournament().getTournamentStatus() != TournamentStatus.DELETED)
                .map(entry -> toResponse(entry, false))
                .orElseThrow(() -> new TeamsNotFoundException("No tournament team has this code")));
    }

    private Tournaments publicTournament(String slug) {
        return tournamentRepo.findPublicTournamentBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
    }

    /**
     * Only the team admin manages a tournament team and sees its code. One without an admin, such as a team made
     * only for this tournament, is managed by the tournament's managers instead.
     */
    boolean canManage(TournamentTeams entry) {
        if (entry.getTeam() != null && entry.getTeam().getTeamAdmin() != null)
            return teamPermissions.hasPermission(entry.getTeam());
        return permissionManager.hasPermission(entry.getTournament(), TournamentPermission.EDIT);
    }

    TournamentEntryResponse toResponse(TournamentTeams entry, boolean canManage) {
        Users admin = entry.getTeam() == null ? null : entry.getTeam().getTeamAdmin();
        Tournaments tournament = entry.getTournament();
        var players = entry.getMembers().stream()
                .map(member -> new TournamentEntryResponse.Player(member.getId(),
                        member.getPlayer() == null ? null : member.getPlayer().getId(),
                        member.getInvitedPlayer() == null ? null : member.getInvitedPlayer().getId(),
                        member.getPlayerName(),
                        member.getPlayer() == null ? null : member.getPlayer().getAvatarUrl(),
                        member.getRole() == null ? null : member.getRole().getId(),
                        member.getRole() == null ? null : member.getRole().getName()))
                .toList();
        return new TournamentEntryResponse(entry.getId(), tournament.getId(), tournament.getName(),
                tournament.getSlug(), tournament.getSport(), entry.getTeam() == null ? null : entry.getTeam().getId(),
                entry.getTeam() == null ? null : entry.getTeam().getSlug(),
                admin == null ? null : admin.getId(), admin == null ? null : admin.getUsername(),
                entry.getName(), entry.getBanner(), entry.getTeamBio(), entry.getAddress(), tournament.isFinished(),
                canManage ? entry.getJoinCode() : null,
                players);
    }
}
