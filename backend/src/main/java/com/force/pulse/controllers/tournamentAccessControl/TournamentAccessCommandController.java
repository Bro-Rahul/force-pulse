package com.force.pulse.controllers.tournamentAccessControl;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.tournamentAccessControl.AddUserToManagerTournamentRequest;
import com.force.pulse.dto.tournamentAccessControl.EditUserPermission;
import com.force.pulse.services.tournamentAccess.TournamentAccessCommandService;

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