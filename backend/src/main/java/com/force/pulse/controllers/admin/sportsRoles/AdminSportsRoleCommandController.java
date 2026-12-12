package com.force.pulse.controllers.admin.sportsRoles;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.dto.admin.sportsRoles.ListSportsRoles;
import com.force.pulse.dto.admin.sportsRoles.SportsRoleDTO;
import com.force.pulse.services.admin.sportsRoles.AdminSportsRolesCommandService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/admin/sports-roles")
@RequiredArgsConstructor
public class AdminSportsRoleCommandController {

    private final AdminSportsRolesCommandService service;

    @GetMapping
    public ResponseEntity<List<ListSportsRoles>> listAllSportsRoles() {
        return service.listAvailableRoles();
    }

    @PostMapping
    public ResponseEntity<Void> createSportRole(@Valid @RequestBody SportsRoleDTO reqDto) {
        return service.createSportRole(reqDto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSportRole(@PathVariable Long id) {
        service.deleteRole(id);
        return ResponseEntity.noContent().build();
    }

}
