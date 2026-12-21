package com.force.pulse.users.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.users.dto.UserProfileDTO;
import com.force.pulse.sportsRoles.dto.SportsRoleDTO;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.sportsRoles.mapper.SportsRolesMapper;
import com.force.pulse.users.mapper.UsersMapper;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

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
