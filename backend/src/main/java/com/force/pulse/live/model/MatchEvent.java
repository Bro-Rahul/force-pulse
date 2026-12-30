package com.force.pulse.live.model;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Map;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.force.pulse.matches.model.TournamentMatch;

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

/**
 * Something that happened in a match of any sport. What only one sport needs is
 * in meta.
 */
@Entity
@Table(name = "match_events")
@Getter
@Setter
@NoArgsConstructor
public class MatchEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private TournamentMatch match;

    /** 1, 2, 3... within the match, with gaps where events were deleted. */
    @Column(nullable = false)
    private Long sequenceNumber;

    /** E.g. FOOTBALL.GOAL. */
    @Column(nullable = false, length = 60)
    private String eventType;

    /** The tournament team's id. */
    private Long teamId;

    /**
     * The memberId of a player in the line-up, like relatedActorId. They may have
     * been removed from it since.
     */
    private Long actorId;

    private Long relatedActorId;

    private Instant occurredAt;

    private boolean isProcessed = false;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> meta = Map.of();

    @CreationTimestamp
    private LocalDateTime createdAt;
}
