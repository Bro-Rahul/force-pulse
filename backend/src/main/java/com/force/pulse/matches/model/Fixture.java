package com.force.pulse.matches.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.force.pulse.tournaments.model.Tournaments;

import jakarta.persistence.Column;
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
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A named set of matches in a tournament, e.g. "Group Stage" or "Quarter
 * Finals".
 */
@Entity
@Table(name = "fixtures")
@Getter
@Setter
@NoArgsConstructor
public class Fixture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournaments tournament;

    /** Unique within the tournament, whatever the case. */
    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private FixtureStage stage = FixtureStage.LEAGUE;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public Fixture(Tournaments tournament, String name) {
        this.tournament = tournament;
        this.name = name;
    }
}
