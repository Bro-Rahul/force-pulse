package com.force.pulse.sportsRoles.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.common.constants.ApiRoutes;
import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.service.SportsRolesQueryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping(ApiRoutes.SPORTS_ROLES)
@RequiredArgsConstructor
@Tag(name = "Sports Roles Available", description = "Get ALL the Sports Roles available")
public class SportsRolesQueryController {

    private final SportsRolesQueryService service;

    @GetMapping
    public ResponseEntity<List<SportsRoleDTO>> listSportsRoles() {
        return ResponseEntity.ok(service.listSportsRoles());
    }

}
