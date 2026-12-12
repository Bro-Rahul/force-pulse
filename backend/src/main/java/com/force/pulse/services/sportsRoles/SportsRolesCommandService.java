package com.force.pulse.services.sportsRoles;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.force.pulse.dto.auth.RegisterOnBoardingRequest.PlayerSportsRoles;
import com.force.pulse.models.Users;
import com.force.pulse.repo.SportsRolesRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SportsRolesCommandService {

    private final SportsRolesRepo sportsRolesRepo;

    public void setSportsRoles(List<PlayerSportsRoles> selectedRoles, Users user) {
        var selectSportsAndRoles = selectedRoles.stream().flatMap(item -> item.getSportsRoles().stream()).toList();

        Set<Long> roles = sportsRolesRepo.findIdsByNamesIgnoreCase(selectSportsAndRoles);
        user.setSportsRolesId(roles);
    }

}