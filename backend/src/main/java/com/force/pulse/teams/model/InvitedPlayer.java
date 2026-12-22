package com.force.pulse.teams.model;

import java.util.UUID;

import com.force.pulse.sportsRoles.model.SportsRoles;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A player the team owner added by name and number, who has no account here yet. They are in the squad
 * straight away. If they open their link, a TeamMembers row for their account replaces this one.
 */
@Entity
@Table(name = "team_invited_players")
@Getter
@Setter
@NoArgsConstructor
public class InvitedPlayer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Teams team;

    @Column(nullable = false)
    private String name;

    /** Ten digits, without the country code. */
    @Column(nullable = false)
    private String phoneNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id")
    private SportsRoles role;

    @Column(nullable = false, unique = true)
    private String inviteToken = UUID.randomUUID().toString();
}
