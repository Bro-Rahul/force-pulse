package com.force.pulse.tournamentTeam.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.service.TeamCodes;
import com.force.pulse.tournaments.model.Tournaments;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A team's own copy inside one tournament. It can be edited without changing
 * the team, and the other way
 * round, until the tournament finishes. After that it is read-only.
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "tournament_team", uniqueConstraints = @UniqueConstraint(name = "uk_tournament_team_tournament_team", columnNames = {
        "tournament_id", "team_id" }))
public class TournamentTeams {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    /**
     * The team it was copied from. Null for a team made
     * only for this tournament, or once that team is deleted.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id")
    private Teams team;

    /** Unique within the tournament, whatever the case. */
    @Column(nullable = false)
    private String name;

    /** Players who enter it join this tournament team. */
    @Column(nullable = false, unique = true)
    private String joinCode = TeamCodes.random();

    private String banner;

    private String teamBio;

    private String address;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "tournamentTeam", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<TournamentTeamMember> members = new ArrayList<>();

    /** A team made only for this tournament. */
    public TournamentTeams(Tournaments tournament, String name) {
        this.tournament = tournament;
        this.name = name;
    }

    /** A copy of an existing team. */
    public TournamentTeams(Tournaments tournament, Teams team) {
        this.tournament = tournament;
        this.team = team;
        this.name = team.getName();
        this.banner = team.getBanner();
        this.teamBio = team.getTeamBio();
        this.address = team.getAddress();
    }

    public void addMember(TournamentTeamMember member) {
        member.setTournamentTeam(this);
        member.setTournament(tournament);
        members.add(member);
    }
}