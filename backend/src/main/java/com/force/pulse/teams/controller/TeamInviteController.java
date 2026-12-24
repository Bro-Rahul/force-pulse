package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.teams.dto.InvitePlayerRequest;
import com.force.pulse.teams.dto.InvitedPlayerResponse;
import com.force.pulse.teams.dto.SetPlayerRoleRequest;
import com.force.pulse.teams.dto.TeamInviteResponse;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.service.TeamInviteService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TeamInviteController {

    private final TeamInviteService service;

    @PostMapping("/{teamId}/invited-players")
    public ResponseEntity<InvitedPlayerResponse> invitePlayer(@PathVariable Long teamId,
            @Valid @RequestBody InvitePlayerRequest request) {
        return service.invitePlayer(teamId, request);
    }

    @PatchMapping("/{teamId}/invited-players/{invitedPlayerId}/role")
    public ResponseEntity<Void> setInvitedPlayerRole(@PathVariable Long teamId, @PathVariable Long invitedPlayerId,
            @RequestBody SetPlayerRoleRequest request) {
        return service.setInvitedPlayerRole(teamId, invitedPlayerId, request.roleId());
    }

    @DeleteMapping("/{teamId}/invited-players/{invitedPlayerId}")
    public ResponseEntity<Void> removeInvitedPlayer(@PathVariable Long teamId, @PathVariable Long invitedPlayerId) {
        return service.removeInvitedPlayer(teamId, invitedPlayerId);
    }

    @PostMapping("/{teamId}/team-code/reset")
    public ResponseEntity<Void> resetTeamCode(@PathVariable Long teamId) {
        return service.resetTeamCode(teamId);
    }

    /** Open to signed-out visitors, so they can see which team it is for before they sign in. The token can also be a team code. */
    @GetMapping("/invites/{token}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<TeamInviteResponse> getInvite(@PathVariable String token) {
        return service.getInvite(token);
    }

    @PostMapping("/invites/{token}/join")
    public ResponseEntity<TeamSlugResponse> join(@PathVariable String token,
            @AuthenticationPrincipal CustomUserDetails user) {
        return service.join(token, user.getUserId());
    }
}
