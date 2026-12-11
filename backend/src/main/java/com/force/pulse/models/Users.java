package com.force.pulse.models;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.force.pulse.constants.UserRoles;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
public class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    private String googleId;

    @Column(unique = true, nullable = false)
    private String email;

    private String username;

    @Enumerated(EnumType.STRING)
    private UserRoles userRole = UserRoles.PLAYER;

    private String avatarUrl;

    private String gender;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    private String pincode;

    private String city;

    private String state;

    private boolean profileCreated;

    protected String guardianContact;

    @ElementCollection
    private Set<Long> sportsRolesId = new HashSet<>();

}
