package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.teams.dto.AddTeamMemberToTeamRequest;
import com.force.pulse.teams.dto.ExitTeamRequest;
import com.force.pulse.teams.dto.RemoveTeamMemberFromTeamRequest;
import com.force.pulse.teams.dto.SetPlayerRoleRequest;
import com.force.pulse.teams.dto.TeamAdminTransferRequest;
import com.force.pulse.teams.service.TeamMemberCommandService;

import org.springframework.web.bind.annotation.RequestBody;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamMemberCommandController {

    private final TeamMemberCommandService service;

    @PatchMapping("/add-member")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> addMemberToTeam(@Valid @RequestBody AddTeamMemberToTeamRequest request) {
        service.addPlayerToTeams(request);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/transfer-admin")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> transferAdminUser(@Valid @RequestBody TeamAdminTransferRequest request) {
        service.transferTeamAdmin(request);
        return ResponseEntity.ok().build();

    }

    @PatchMapping("/remove-member")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> removeTeamMemberFromTeam(@Valid @RequestBody RemoveTeamMemberFromTeamRequest request) {
        service.removeTeamMemberFromTeam(request);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{teamId}/members/{userId}/role")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> setMemberRole(@PathVariable Long teamId, @PathVariable Long userId,
            @RequestBody SetPlayerRoleRequest request) {
        service.setMemberRole(teamId, userId, request.roleId());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/exit-team")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> exitFromTeam(@Valid @RequestBody ExitTeamRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        service.exitFromTeam(request, user.getUserId());
        return ResponseEntity.ok().build();
    }
}
