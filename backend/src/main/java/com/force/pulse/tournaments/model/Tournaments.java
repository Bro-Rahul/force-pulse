package com.force.pulse.tournaments.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.force.pulse.users.model.Users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.force.pulse.tournamentAccess.model.TournamentAccessControl;
import com.force.pulse.common.model.AvailableSports;

@Entity
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class Tournaments {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String banner;

    private String logo;

    @Column(columnDefinition = "text")
    private String description;

    @Column(unique = true)
    private String slug;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    @CreationTimestamp
    private LocalDateTime createdAt;

    private String state;

    private String pinCode;

    private String city;

    private String venue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TournamentStatus tournamentStatus = TournamentStatus.DRAFT;

    @Column(columnDefinition = "text")
    private String termsAndConditions;

    @Column(columnDefinition = "text")
    private String gameRules;

    // A tournament has one sport.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AvailableSports sport;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SportFormates format;

    @Column(nullable = false)
    private Integer totalTeams;

    /** How many teams of each group go on to the knockout, or of the one table without groups. Null until decided. */
    private Integer qualifiersPerGroup;

    /** SportSpecificDetails, e.g. cricket overs. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Object additionalDetails;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private TournamentMetaDetail metaDetail = new TournamentMetaDetail(null);

    // Many users can manage this tournament (each with their own permissions)
    @OneToMany(mappedBy = "tournament")
    private List<TournamentAccessControl> accessControls;

    @ManyToOne
    private Users tournamentOrganizer;

    /** Once finished, its rules, teams, matches and scores are read-only. */
    public boolean isFinished() {
        return tournamentStatus == TournamentStatus.COMPLETED
                || endDate != null && endDate.toLocalDate().isBefore(LocalDate.now());
    }

}