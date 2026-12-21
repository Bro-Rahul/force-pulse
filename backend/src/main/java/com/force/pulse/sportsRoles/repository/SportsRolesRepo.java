package com.force.pulse.sportsRoles.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.sportsRoles.model.SportsRoles;

public interface SportsRolesRepo extends JpaRepository<SportsRoles, Long> {

    List<SportsRoleDTO> findBy();

    Optional<SportsRoles> findByNameIgnoreCase(String name);

    // In SportsRolesRepository
    boolean existsByNameIgnoreCaseAndParentRoleIsNull(String name);

    boolean existsByNameIgnoreCaseAndParentRole(String name, SportsRoles parentRole);

}
