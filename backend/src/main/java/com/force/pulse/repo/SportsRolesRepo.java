package com.force.pulse.repo;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.admin.sportsRoles.SportsRoleDTO;
import com.force.pulse.models.SportsRoles;

public interface SportsRolesRepo extends JpaRepository<SportsRoles, Long> {
    @Query("""
                SELECT s.id FROM SportsRoles s
                WHERE LOWER(s.name) IN :names
            """)
    Set<Long> findIdsByNamesIgnoreCase(
            @Param("names") Collection<String> names);

    List<SportsRoleDTO> findBy();

    Optional<SportsRoles> findByNameIgnoreCase(String name);

}
