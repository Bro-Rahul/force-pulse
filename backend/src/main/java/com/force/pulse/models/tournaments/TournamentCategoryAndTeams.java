package com.force.pulse.models.tournaments;

import com.force.pulse.constants.tournament.TeamRegisterationStatus;
import com.force.pulse.models.teams.Teams;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
 * Join entity between {@link TournamentCategory} and {@link Teams}
 * (many-to-many).
 * A team can take part in many tournament categories, and a category has many
 * teams.
 * The (category, team) pair is unique: a team registers for a given category
 * only once.
 */
@Entity
@Table(name = "tournament_category_teams", uniqueConstraints = {
        @UniqueConstraint(name = "uk_tournament_category_teams_category_team", columnNames = {
                "tournament_category_id", "team_id" })
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TournamentCategoryAndTeams {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Teams team;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tournament_category_id", nullable = false)
    private TournamentCategory sportsCategory;

    @Enumerated(EnumType.STRING)
    private TeamRegisterationStatus registerationStatus = TeamRegisterationStatus.PENDING;

}