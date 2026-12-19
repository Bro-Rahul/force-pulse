package com.force.pulse.controllers.teams;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.teams.CreateNewTeamRequest;
import com.force.pulse.services.teams.TeamCommandService;

import io.swagger.v3.oas.annotations.parameters.RequestBody;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class TeamCommandController {

    private final TeamCommandService service;

    @PostMapping
    public ResponseEntity<Void> createNewTeam(@Valid @RequestPart CreateNewTeamRequest teamRequest,
            @RequestPart(required = false) MultipartFile teamBanner) {

        return service.createNewTeam(teamRequest, teamBanner);
    }

    @PatchMapping("/{teamId}")
    public ResponseEntity<Void> updateTeamDetails(
            @PathVariable Long teamId,
            @Valid @RequestBody CreateNewTeamRequest updateRequest) {
        return service.updateTeamName(teamId, updateRequest);
    }

}
