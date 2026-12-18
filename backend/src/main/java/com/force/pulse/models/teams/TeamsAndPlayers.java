package com.force.pulse.models.teams;

import com.force.pulse.models.users.Users;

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

/**
 * Join entity between {@link Teams} and {@link Users} (many-to-many).
 * The (team, player) pair is unique: a player can be in a given team only once.
 */
@Entity
@Table(name = "teams_and_players", uniqueConstraints = {
        @UniqueConstraint(name = "uk_teams_and_players_team_player", columnNames = { "team_id", "player_id" })
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TeamsAndPlayers {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player_id", nullable = false)
    private Users player;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Teams team;

}
