package com.force.pulse.models.tournaments;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.force.pulse.constants.tournament.AgeFormat;
import com.force.pulse.constants.tournament.AvailableSports;
import com.force.pulse.constants.tournament.GenderFormat;
import com.force.pulse.constants.tournament.TournamentFormat;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class TournamentMatches {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Enumerated(EnumType.STRING)
    private AvailableSports selectedSports;

    @Enumerated(EnumType.STRING)
    private TournamentFormat format;

    private String divisionName;

    private boolean hasDivision;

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

}