package com.force.pulse.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.force.pulse.dto.tournamentAccessControl.ManagerDetailsResponse;
import com.force.pulse.models.users.Users;

import java.util.List;
import java.util.Optional;

public interface UsersRepo extends JpaRepository<Users, Long> {

    Optional<Users> findByEmail(String email);

    @Query("""
                SELECT new com.force.pulse.dto.tournamentAccessControl.ManagerDetailsResponse(
                    u.id,
                    u.username,
                    u.email,
                    u.avatarUrl
                )
                FROM Users u
                WHERE u.id IN :ids
            """)
    List<ManagerDetailsResponse> getManagerDetails(@Param("ids") List<Long> ids);

    List<Users> findByEmailIn(List<String> emailList);

}