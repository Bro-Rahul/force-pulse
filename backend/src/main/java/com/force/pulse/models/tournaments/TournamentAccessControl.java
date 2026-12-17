package com.force.pulse.models.tournaments;

import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.models.users.Users;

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
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Join entity between {@link Tournaments} and {@link Users} (many-to-many).
 * One tournament can be managed by many users, and one user can manage many tournaments.
 * Each row holds the permissions a single user has on a single tournament.
 */
@Entity
@Table(uniqueConstraints = {
        @UniqueConstraint(name = "uk_tournament_access_control_tournament_user", columnNames = { "tournament_id", "user_id" })
})
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class TournamentAccessControl {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private Users user;

    // permissions of this user on this tournament, stored as JSONB, e.g. ["EDIT", "SCORER"]
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private List<TournamentPermission> permissions = new ArrayList<>();

}
