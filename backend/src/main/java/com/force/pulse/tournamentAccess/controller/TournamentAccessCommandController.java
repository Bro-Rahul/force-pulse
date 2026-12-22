package com.force.pulse.tournamentAccess.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.tournamentAccess.dto.AddUserToManagerTournamentRequest;
import com.force.pulse.tournamentAccess.dto.EditUserTournamentPermission;
import com.force.pulse.tournamentAccess.service.TournamentAccessCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/organize/tournaments/{slug}/access-control")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
@Tag(name = "Tournament Access Control", description = "Grant the player to manage the tournament")
public class TournamentAccessCommandController {

    private final TournamentAccessCommandService service;

    @PostMapping
    public ResponseEntity<Void> addUserToManageTournament(
            @PathVariable String slug,
            @Valid @RequestBody AddUserToManagerTournamentRequest request) {
        service.assignPermissionToUser(slug, request);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping
    public ResponseEntity<Void> editUserPermission(@PathVariable String slug,
            @Valid @RequestBody EditUserTournamentPermission request) {
        service.patchPermission(slug, request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> removeUserToManageTournament(@PathVariable String slug,
            @PathVariable Long userId) {
        service.removeCompleteAccess(slug, userId);
        return ResponseEntity.noContent().build();
    }

}