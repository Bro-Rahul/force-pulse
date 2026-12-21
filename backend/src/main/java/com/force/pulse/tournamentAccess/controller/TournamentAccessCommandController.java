package com.force.pulse.tournamentAccess.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.tournamentAccess.dto.AddUserToManagerTournamentRequest;
import com.force.pulse.tournamentAccess.dto.EditUserPermission;
import com.force.pulse.tournamentAccess.service.TournamentAccessCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping(ApiRoutes.ORGANISER_TOURNAMENT)
@RequiredArgsConstructor
@Tag(name = "Tournament Access Control", description = "Grant the player to manage the tournament")
public class TournamentAccessCommandController {

    private final TournamentAccessCommandService service;

    @PostMapping("/access-control")
    public ResponseEntity<Void> addUserToManageTournament(
            @Valid @RequestBody AddUserToManagerTournamentRequest request) {
        service.assignPermissionToUser(request.getTournamentId(), request.getUserId(), request.getPermission());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/access-control/{id}")
    public ResponseEntity<Void> removePermission(@PathVariable EditUserPermission editPermission) {
        service.patchPermission(editPermission);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("access-control/{id}")
    public ResponseEntity<Void> removeUserToManageTournament(@PathVariable Long id) {
        service.removeCompleteAccess(id);
        return ResponseEntity.noContent().build();
    }

}