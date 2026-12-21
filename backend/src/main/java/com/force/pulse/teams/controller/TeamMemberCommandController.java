package com.force.pulse.teams.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.teams.dto.AddTeamMemberToTeamRequest;
import com.force.pulse.teams.dto.ExitTeamRequest;
import com.force.pulse.teams.dto.RemoveTeamMemberFromTeamRequest;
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
        return service.addPlayerToTeams(request);
    }

    @PatchMapping("/transfer-admin")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> transferAdminUser(@Valid @RequestBody TeamAdminTransferRequest request) {
        return service.transferTeamAdmin(request);

    }

    @PatchMapping("/remove-member")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> removeTeamMemberFromTeam(@Valid @RequestBody RemoveTeamMemberFromTeamRequest request) {
        return service.removeTeamMemberFromTeam(request);
    }

    @PatchMapping("/exit-team")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> exitFromTeam(@Valid @RequestBody ExitTeamRequest request) {
        return service.exitFromTeam(request);
    }
}
