package com.force.pulse.services.auth;

import java.util.Optional;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.models.users.Users;
import com.force.pulse.repo.UsersRepo;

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
