package com.force.pulse.models.tournaments;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.force.pulse.constants.tournament.TournamentPermission;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class TournamentAccessControl {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "tournament_id", nullable = false, unique = true)
    private Tournaments tournament;

    // userId -> permissions, stored as JSONB, e.g. {"12": ["TOURNAMENT_ADMIN"], "47": ["EDIT", "SCORER"]}
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private Map<Long, List<TournamentPermission>> permissionsList = new HashMap<>();

}
