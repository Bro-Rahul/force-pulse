package com.force.pulse.teams.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.service.TeamCommandService;

import org.springframework.web.bind.annotation.RequestBody;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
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
    public ResponseEntity<Void> createNewTeam(@Valid @RequestPart("teamRequest") CreateNewTeamRequest teamRequest,
            @RequestPart(required = false) MultipartFile teamBanner) {

        service.createNewTeam(teamRequest, teamBanner);
        return ResponseEntity.status(201).build();
    }

    @PatchMapping("/{teamId}/team-detail")
    public ResponseEntity<Void> updateTeamDetails(
            @PathVariable Long teamId,
            @Valid @RequestBody CreateNewTeamRequest updateRequest) {
        service.updateTeamName(teamId, updateRequest);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{teamId}/banner")
    public ResponseEntity<Void> updateTeamBanner(
            @PathVariable Long teamId,
            @RequestPart("teamBanner") MultipartFile bannerFile) {

        service.updateTeamBanner(teamId, bannerFile);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{teamId}")
    public ResponseEntity<Void> deleteTeam(@PathVariable Long teamId) {
        service.deleteTeam(teamId);
        return ResponseEntity.ok().build();
    }
}
