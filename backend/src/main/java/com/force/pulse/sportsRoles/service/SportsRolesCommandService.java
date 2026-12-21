package com.force.pulse.sportsRoles.service;

import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.users.model.Users;
import com.force.pulse.sportsRoles.repository.SportsRolesRepo;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SportsRolesCommandService {

    private final SportsRolesRepo sportsRolesRepo;

    public void setSportsRoles(List<Long> selectedRoles, Users user) {

        Set<Long> ids = Set.copyOf(selectedRoles);
        List<SportsRoles> roles = sportsRolesRepo.findAllById(ids);
        if (roles.size() != ids.size()) {
            throw new IllegalArgumentException("One or more selected sports roles do not exist");
        }
        user.getSports().clear();
        user.getSports().addAll(roles);
    }

}