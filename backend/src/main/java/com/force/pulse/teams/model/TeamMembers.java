package com.force.pulse.teams.model;

import com.force.pulse.sportsRoles.model.SportsRoles;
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

/**
 * Team membership: join entity between {@link Teams} and {@link Users} (many-to-many).
 * The (team, player) pair is unique: a player can be in a given team only once.
 */
@Entity
@Table(name = "team_members", uniqueConstraints = {
        @UniqueConstraint(name = "uk_team_members_team_player", columnNames = { "team_id", "player_id" })
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TeamMembers {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player_id", nullable = false)
    private Users player;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Teams team;

    /** Playing role in this team, e.g. goalkeeper. Null until the owner sets it. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id")
    private SportsRoles role;

}
