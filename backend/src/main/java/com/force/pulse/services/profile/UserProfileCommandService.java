package com.force.pulse.services.profile;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.profile.EditUserProfileRequest;
import com.force.pulse.dto.sportsRoles.AddSportsRoleRequest;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.models.users.Users;
import com.force.pulse.permissions.UserProfilePermissionManger;
import com.force.pulse.repo.UsersRepo;
import com.force.pulse.services.sportsRoles.SportsRolesCommandService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserProfileCommandService {

    private final UsersRepo repo;
    private final SportsRolesCommandService service;
    private final UserProfilePermissionManger permissionManger;

    @Transactional
    public ResponseEntity<Void> addPlayerSports(Long userId, AddSportsRoleRequest request) {
        Users user = repo.findById(userId).orElseThrow(() -> new UserNotFoundException("User not found."));
        boolean hasPermission = permissionManger.checkPermission(user);
        if (!hasPermission)
            throw new AccessDeniedException("Your Don't have the permission  ");

        service.setSportsRoles(request.getPlayerSportsRolesIds(), user);
        repo.save(user);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> editUserProfile(Long userId, EditUserProfileRequest request) {
        Users user = repo.findById(userId).orElseThrow(() -> new UserNotFoundException("User not found."));

        if (request.getUsername() != null)
            user.setUsername(request.getUsername());
        boolean hasPermission = permissionManger.checkPermission(user);
        if (!hasPermission)
            throw new AccessDeniedException("Your Don't have the permission  ");

        if (request.getGuardianContact() != null)
            user.setGuardianContact(request.getGuardianContact());
        if (request.getPhoneNumber() != null)
            user.setPhoneNumber(request.getPhoneNumber());

        if (request.getLocationDetail() != null) {
            user.setCity(request.getLocationDetail().getCity());
            user.setPinCode(request.getLocationDetail().getPincode());
            user.setState(request.getLocationDetail().getState());
        }
        repo.save(user);
        return ResponseEntity.noContent().build();
    }

}
