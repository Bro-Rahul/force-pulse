package com.force.pulse.teams.model;

import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.teams.service.TeamCodes;
import com.force.pulse.users.model.Users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Teams {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    /** Can be the same as another team's; the slug and team code are unique. */
    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    /** The team's logo: a path relative to the upload root. */
    private String banner;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AvailableSports sport;

    /** Anyone who has it can join the team. The team admin can replace it. */
    @Column(nullable = false, unique = true)
    private String teamCode = TeamCodes.random();

    private String address;

    private String teamBio;

    @ManyToOne
    private Users teamAdmin;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}