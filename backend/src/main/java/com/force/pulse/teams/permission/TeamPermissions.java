package com.force.pulse.teams.permission;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.force.pulse.teams.model.Teams;
import com.force.pulse.auth.security.CustomUserDetails;

@Component
public class TeamPermissions {

    public boolean hasPermission(Teams team) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        CustomUserDetails customUserDetails = (CustomUserDetails) authentication.getPrincipal();

        if (customUserDetails != null && team.getTeamAdmin().getId().equals(customUserDetails.getUserId()))
            return true;

        return false;

    }

}
