package com.force.pulse.teams.service;

import org.springframework.stereotype.Component;

import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.sportsRoles.repository.SportsRolesRepo;
import com.force.pulse.tournamentCategory.model.AvailableSports;

import lombok.RequiredArgsConstructor;

/** Loads a playing role and checks that it belongs to the team's sport. */
@Component
@RequiredArgsConstructor
public class TeamRoleFinder {

    private final SportsRolesRepo sportsRolesRepo;

    /** Returns null when no role was chosen. */
    public SportsRoles find(Long roleId, AvailableSports sport) {
        if (roleId == null)
            return null;
        if (sport == null)
            throw new IllegalArgumentException("Choose the team's sport before giving players a role");
        SportsRoles role = sportsRolesRepo.findById(roleId)
                .orElseThrow(() -> new IllegalArgumentException("That playing role doesn't exist"));
        SportsRoles root = role;
        while (root.getParentRole() != null)
            root = root.getParentRole();
        if (root == role || !root.getName().equalsIgnoreCase(sport.name()))
            throw new IllegalArgumentException("That role isn't a " + sport.name().toLowerCase() + " role");
        return role;
    }
}
