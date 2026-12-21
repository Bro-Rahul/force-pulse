package com.force.pulse.sportsRoles.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.mapper.SportsRolesMapper;
import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.sportsRoles.repository.SportsRolesRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SportsRolesQueryService {

    private final SportsRolesRepo sportsRolesRepo;
    private final SportsRolesMapper mapper;

    public ResponseEntity<List<SportsRoleDTO>> listSportsRoles() {
        List<SportsRoles> sportsRoles = sportsRolesRepo.findAll();

        return ResponseEntity.ok().body(sportsRoles.stream().map(mapper::toListDTO).toList());
    }

}
