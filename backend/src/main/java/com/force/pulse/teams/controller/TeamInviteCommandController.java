package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.service.TeamInviteService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Players the admin adds by name and phone number, and the personal link each gets. For the team code, see TeamJoinCommandController. */
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TeamInviteCommandController {

    private final TeamInviteService service;

    @PostMapping("/{teamId}/invited-players")
    public ResponseEntity<InvitedPlayerResponse> invitePlayer(@PathVariable Long teamId,
            @Valid @RequestBody InvitePlayerRequest request) {
        return ResponseEntity.status(201).body(service.invitePlayer(teamId, request));
    }

    @PatchMapping("/{teamId}/invited-players/{invitedPlayerId}/role")
    public ResponseEntity<Void> setInvitedPlayerRole(@PathVariable Long teamId, @PathVariable Long invitedPlayerId,
            @RequestBody SetPlayerRoleRequest request) {
        service.setInvitedPlayerRole(teamId, invitedPlayerId, request.roleId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{teamId}/invited-players/{invitedPlayerId}")
    public ResponseEntity<Void> removeInvitedPlayer(@PathVariable Long teamId, @PathVariable Long invitedPlayerId) {
        service.removeInvitedPlayer(teamId, invitedPlayerId);
        return ResponseEntity.noContent().build();
    }

    /** Adds the signed-in user to the team, in the place saved for this invited player. */
    @PostMapping("/invites/{token}/join")
    public ResponseEntity<TeamSlugResponse> acceptInvite(@PathVariable String token,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(service.acceptInvite(token, user.getUserId()));
    }
}
