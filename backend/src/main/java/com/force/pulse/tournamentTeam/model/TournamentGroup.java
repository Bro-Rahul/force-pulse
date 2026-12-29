package com.force.pulse.tournamentTeam.model;

import com.force.pulse.tournaments.model.Tournaments;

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

/** Teams with their own points table in the league part of a league + knockout, e.g. "Group A". */
@Entity
@Table(name = "tournament_groups")
@Getter
@Setter
@NoArgsConstructor
public class TournamentGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    /** Unique within the tournament, whatever the case. */
    @Column(nullable = false, length = 50)
    private String name;

    public TournamentGroup(Tournaments tournament, String name) {
        this.tournament = tournament;
        this.name = name;
    }
}
