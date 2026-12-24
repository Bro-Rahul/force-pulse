package com.force.pulse.users.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.tournaments.model.Tournaments;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.force.pulse.sportsRoles.model.SportsRoles;
@Entity
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    private String googleId;

    /** Always in lower case. */
    @Column(unique = true, nullable = false)
    private String email;

    private String username;

    @Enumerated(EnumType.STRING)
    private UserRoles userRole = UserRoles.PLAYER;

    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    private UserGender gender;

    private LocalDate dateOfBirth;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    private String pinCode;

    private String city;

    private String state;

    private boolean profileCreated;

    /** Ten digits, without the country code. Null until the player completes their profile. */
    @Column(unique = true)
    private String phoneNumber;

    private String guardianContact;

    @ManyToMany
    @JoinTable(name = "player_sports", joinColumns = @JoinColumn(name = "player_id"), inverseJoinColumns = @JoinColumn(name = "sport_id"))
    private Set<SportsRoles> sports = new HashSet<>();

    @OneToMany(mappedBy = "tournamentOrganizer")
    private List<Tournaments> tournamentsOrganize;

    // Tournaments this user can manage (each with their own permissions)
    @OneToMany(mappedBy = "user")
    private List<TournamentAccessControl> tournamentAccesses;

    // Teams this user is part of (many-to-many with Teams through TeamMembers)
    @OneToMany(mappedBy = "player")
    private List<TeamMembers> teams;

    @OneToMany(mappedBy = "teamAdmin")
    private List<Teams> managedTeams;

}
