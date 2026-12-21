package com.force.pulse.tournamentTeam.model;

import java.util.ArrayList;
import java.util.List;

import com.force.pulse.tournamentCategory.model.TeamRegisterationStatus;
import com.force.pulse.teams.model.Teams;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournaments.model.Tournaments;
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
/**
 * A team's entry in one category of a tournament. A team can enter several
 * categories of the same tournament, but each category only once
 * (UNIQUE tournament_category_id, team_id).
 */
@Table(name = "tournament_team", uniqueConstraints = @UniqueConstraint(name = "uk_tournament_team_category_team", columnNames = {
        "tournament_category_id", "team_id" }))
public class TournamentTeams {

    // changes into table
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_category_id", nullable = false)
    private TournamentCategory tournamentCategory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private Teams team;

    @Enumerated(EnumType.STRING)
    private TeamRegisterationStatus status = TeamRegisterationStatus.PENDING;

    @OneToMany(mappedBy = "tournamentTeam", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TournamentTeamMember> members = new ArrayList<>();
}