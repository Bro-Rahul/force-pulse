package com.force.pulse.auth.service;

import java.util.Optional;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomUserDetailService implements UserDetailsService {

    private final UsersRepo repo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Optional<Users> optionalUser = repo.findByEmail(username);
        if (optionalUser.isEmpty())
            throw new UsernameNotFoundException("No Such User exits with this credencials");
        Users user = optionalUser.get();
        return new CustomUserDetails(user);
    }
}
