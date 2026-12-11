package com.force.pulse.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import com.force.pulse.models.Users;
import java.util.Optional;

public interface UsersRepo extends JpaRepository<Users, Long> {

    Optional<Users> findByEmail(String email);
}
