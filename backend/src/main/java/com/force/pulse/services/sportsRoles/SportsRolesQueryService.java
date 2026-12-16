package com.force.pulse.services.sportsRoles;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.sportsRoles.SportsRoleDTO;
import com.force.pulse.mappers.SportsRolesMapper;
import com.force.pulse.models.users.SportsRoles;
import com.force.pulse.repo.SportsRolesRepo;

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
