package com.force.pulse.tournamentTeam.model;


import com.force.pulse.common.validation.PhoneNumbers;
import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A player in a tournament team. The database allows each player, and each phone number, once per tournament. */
@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "tournament_team_member", uniqueConstraints = {
        @UniqueConstraint(name = "uk_tournament_team_member_player", columnNames = { "tournament_id", "player_id" }),
        @UniqueConstraint(name = "uk_tournament_team_member_invited_player", columnNames = { "tournament_id",
                "invited_player_id" }),
        @UniqueConstraint(name = "uk_tournament_team_member_phone", columnNames = { "tournament_id", "phone_number" }) })
public class TournamentTeamMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_team_id", nullable = false)
    private TournamentTeams tournamentTeam;

    /** Same as the tournament team's. Kept here so the unique constraints can use it. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id")
    private Users player;

    /** A player without an account in the team it was copied from. Null, like player, for one only known here. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invited_player_id")
    private InvitedPlayer invitedPlayer;

    /** As it was when they were added to the line-up. */
    @Column(nullable = false)
    private String playerName;

    /** Ten digits, or null when the player had given no number. */
    private String phoneNumber;

    /** The role this player takes in this tournament. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id")
    private SportsRoles role;

    public TournamentTeamMember(Users player, SportsRoles role) {
        this.player = player;
        this.playerName = player.getUsername() == null ? player.getEmail() : player.getUsername();
        this.phoneNumber = PhoneNumbers.lastTenDigits(player.getPhoneNumber());
        this.role = role;
    }

    /** Someone added only to this tournament team. */
    public TournamentTeamMember(String playerName, String phoneNumber, SportsRoles role) {
        this.playerName = playerName;
        this.phoneNumber = phoneNumber;
        this.role = role;
    }

    public TournamentTeamMember(InvitedPlayer invitedPlayer, SportsRoles role) {
        this.invitedPlayer = invitedPlayer;
        this.playerName = invitedPlayer.getName();
        this.phoneNumber = PhoneNumbers.lastTenDigits(invitedPlayer.getPhoneNumber());
        this.role = role;
    }
}
