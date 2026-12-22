package com.force.pulse.tournamentTeam.model;

import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.service.PhoneNumbers;
import com.force.pulse.users.model.Users;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "tournament_team_member", uniqueConstraints = @UniqueConstraint(columnNames = { "tournament_team_id", "player_id" }))
public class TournamentTeamMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_team_id", nullable = false)
    private TournamentTeams tournamentTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id")
    private Users player;

    /** Set instead of player for someone the owner added who has no account. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invited_player_id")
    private InvitedPlayer invitedPlayer;

    /** The role this player takes in this tournament. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id")
    private SportsRoles role;

    public String playerName() {
        return player != null ? player.getUsername() : invitedPlayer.getName();
    }

    /** Ten digits, or null when the player has given no number. */
    public String playerPhone() {
        return PhoneNumbers.lastTenDigits(player != null ? player.getPhoneNumber() : invitedPlayer.getPhoneNumber());
    }
}