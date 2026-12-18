package com.force.pulse.controllers.sportsRoles;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.force.pulse.constants.ApiRoutes;
import com.force.pulse.dto.sportsRoles.SportsRoleDTO;
import com.force.pulse.services.sportsRoles.SportsRolesQueryService;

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
        return service.listSportsRoles();
    }

}
