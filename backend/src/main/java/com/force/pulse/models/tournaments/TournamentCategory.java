package com.force.pulse.models.tournaments;

import java.util.List;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.force.pulse.constants.tournament.AgeFormat;
import com.force.pulse.constants.tournament.AvailableSports;
import com.force.pulse.constants.tournament.GenderFormat;
import com.force.pulse.constants.tournament.SportFormates;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * One sport setup offered by a tournament: sport, division, age group, gender,
 * format and team sizes. A tournament can have several categories for the same
 * sport.
 */
@Entity
@Table(name = "tournament_categories")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class TournamentCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "tournament_categories_seq")
    @SequenceGenerator(name = "tournament_categories_seq", sequenceName = "tournament_categories_seq", allocationSize = 50)
    private Long id;

    @Enumerated(EnumType.STRING)
    private AvailableSports selectedSports;

    @Enumerated(EnumType.STRING)
    private SportFormates format;

    private String divisionName;

    @Enumerated(EnumType.STRING)
    private AgeFormat ageFormat;

    @Enumerated(EnumType.STRING)
    private GenderFormat genderFormat;

    private Integer totalTeams;

    private Integer playersPerTeam;

    private Integer substitutesAllow;

    @ManyToOne
    private Tournaments tournament;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private Object additionalDetails;

    @OneToMany(mappedBy = "sportsCategory")
    private List<TournamentCategoryAndTeams> participatedTeams;

}