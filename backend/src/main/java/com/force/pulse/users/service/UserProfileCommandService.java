package com.force.pulse.users.service;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.users.dto.EditUserProfileRequest;
import com.force.pulse.sportsRoles.dto.AddSportsRoleRequest;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.common.validation.PhoneNumbers;
import com.force.pulse.users.mapper.UsersMapper;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.permission.UserProfilePermissionManger;
import com.force.pulse.users.repository.UsersRepo;
import com.force.pulse.sportsRoles.service.SportsRolesCommandService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserProfileCommandService {

    private final UsersRepo repo;
    private final UsersMapper usersMapper;
    private final SportsRolesCommandService service;
    private final UserProfilePermissionManger permissionManger;

    @Transactional
    public ResponseEntity<Void> addPlayerSports(Long userId, AddSportsRoleRequest request) {
        Users user = repo.findById(userId).orElseThrow(() -> new UserNotFoundException("User not found."));
        boolean hasPermission = permissionManger.hasPermission(user);
        if (!hasPermission)
            throw new AccessDeniedException("Your Don't have the permission  ");

        service.setSportsRoles(request.getPlayerSportsRolesIds(), user);
        repo.save(user);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> editUserProfile(Long userId, EditUserProfileRequest request) {
        Users user = repo.findById(userId).orElseThrow(() -> new UserNotFoundException("User not found."));

        boolean hasPermission = permissionManger.hasPermission(user);
        if (!hasPermission)
            throw new AccessDeniedException("Your Don't have the permission  ");

        String phone = null;
        if (request.getPhoneNumber() != null) {
            phone = PhoneNumbers.require(request.getPhoneNumber());
            if (repo.existsByPhoneNumberAndIdNot(phone, userId))
                throw new IllegalArgumentException("Another account already uses this phone number");
        }
        usersMapper.updateProfile(request, phone, user);
        repo.save(user);
        return ResponseEntity.noContent().build();
    }

}
