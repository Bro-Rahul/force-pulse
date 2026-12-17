package com.force.pulse.permissions;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.models.users.Users;

@Component
public class UserProfilePermissionManger {

    public boolean checkPermission(Users user) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication.getPrincipal().equals("anonymousUser")) {
            return false;
        }

        if (!(authentication.getPrincipal() instanceof CustomUserDetails userDetails))
            return false;

        return user.getId().equals(userDetails.getUserId());
    }
}
