package com.force.pulse.services.auth;

import java.util.Collection;
import java.util.Collections;
import java.util.Optional;

import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.force.pulse.models.Users;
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
        return new UserDetails() {
            @Override
            public Collection<? extends GrantedAuthority> getAuthorities() {
                return Collections.singleton(new SimpleGrantedAuthority(user.getUserRole().name()));
            }

            @Override
            public @Nullable String getPassword() {
                return null;
            }

            @Override
            public String getUsername() {
                // The JWT subject is the email, so JwtService.isTokenValid compares against this.
                return user.getEmail();
            }
        };
    }
}
