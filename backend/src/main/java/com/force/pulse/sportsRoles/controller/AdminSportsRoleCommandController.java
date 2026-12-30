package com.force.pulse.sportsRoles.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.service.AdminSportsRolesCommandService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.ADMIN_SPORTS_ROLES)
@RequiredArgsConstructor
@Tag(name = "Sports Roles To Add Sports Roles", description = "this api is mark to remove as schema chage and now can i add the custome facility")
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminSportsRoleCommandController {

    private final AdminSportsRolesCommandService service;

    @GetMapping
    public ResponseEntity<List<SportsRoleDTO>> listAllSportsRoles() {
        return ResponseEntity.ok(service.listAvailableRoles());
    }

    @PostMapping
    public ResponseEntity<Void> createSportRole(@Valid @RequestBody SportsRoleDTO reqDto) {
        service.createSportRole(reqDto);
        return ResponseEntity.status(201).build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSportRole(@PathVariable Long id) {
        service.deleteRole(id);
        return ResponseEntity.noContent().build();
    }
}
