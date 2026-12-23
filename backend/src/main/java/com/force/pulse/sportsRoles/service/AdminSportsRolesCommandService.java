package com.force.pulse.sportsRoles.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.exception.SportRolesNotFoundException;
import com.force.pulse.sportsRoles.mapper.SportsRolesMapper;
import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.sportsRoles.repository.SportsRolesRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
// @PreAuthorize("isAuthenticated()")
public class AdminSportsRolesCommandService {

    private final SportsRolesRepo sportsRolesRepo;
    private final SportsRolesMapper mapper;

    public ResponseEntity<List<SportsRoleDTO>> listAvailableRoles() {
        return ResponseEntity.ok(sportsRolesRepo.findAll().stream().map(mapper::toListDTO).toList());
    }

    public ResponseEntity<Void> createSportRole(SportsRoleDTO reqDto) {
        String normalizedName = reqDto.name.trim().toLowerCase();
        SportsRoles sportsRole = new SportsRoles();
        sportsRole.setName(normalizedName);

        if (reqDto.parentId != null || reqDto.parent != null && !reqDto.parent.isBlank()) {
            // Names can repeat (football and pickleball both have a "defender"), so the id is safer.
            SportsRoles parentRole = (reqDto.parentId != null ? sportsRolesRepo.findById(reqDto.parentId)
                    : sportsRolesRepo.findByNameIgnoreCase(reqDto.parent.trim()))
                    .orElseThrow(() -> new SportRolesNotFoundException("No Such Roles or Sports Exists"));

            if (sportsRolesRepo.existsByNameIgnoreCaseAndParentRole(normalizedName, parentRole)) {
                throw new IllegalArgumentException("Role already exists under this parent");
            }
            sportsRole.setParentRole(parentRole);
        } else {
            if (sportsRolesRepo.existsByNameIgnoreCaseAndParentRoleIsNull(normalizedName)) {
                throw new IllegalArgumentException("Top-level sport already exists");
            }
        }

        sportsRolesRepo.save(sportsRole);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    public void deleteRole(Long id) {
        sportsRolesRepo.deleteById(id);
        return;
    }
}
