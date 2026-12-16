package com.force.pulse.services.profile;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.dto.profile.UserProfileDTO;
import com.force.pulse.dto.sportsRoles.SportsRoleDTO;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.mappers.SportsRolesMapper;
import com.force.pulse.mappers.UsersMapper;
import com.force.pulse.models.users.Users;
import com.force.pulse.repo.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserProfileQueryService {

    private final UsersRepo repo;

    private final SportsRolesMapper sportsRolesMapper;

    private final UsersMapper usersMapper;

    private Users getUser(Long userId) {
        Users user = repo.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("No such user exists with this credencials"));
        return user;
    }

    @Transactional
    public ResponseEntity<UserProfileDTO> userProfile(Long userId) {
        Users user = getUser(userId);

        return ResponseEntity.ok(usersMapper.toUserProfileDTO(user));
    }

    @Transactional
    public ResponseEntity<List<SportsRoleDTO>> getUserSportsAndRoles(Long userId) {
        Users user = getUser(userId);
        var response = user.getSports().stream().map(sportsRolesMapper::toListDTO).toList();
        return ResponseEntity.ok(response);
    }
}
