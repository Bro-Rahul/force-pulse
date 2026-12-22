package com.force.pulse.teams.model;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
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

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Teams {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    /** The team's logo: a path relative to the upload root. */
    private String banner;

    /** Null only for teams made before sports were added, until their owner picks one. */
    @Enumerated(EnumType.STRING)
    private AvailableSports sport;

    /** Secret part of the team's invite link. */
    @Column(nullable = false, unique = true)
    private String inviteToken = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private String teamBio;

    @ManyToOne
    private Users teamAdmin;

    @OneToMany(mappedBy = "team")
    List<TournamentTeams> participatedTournaments;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private TeamMetaDetail teamMetaDetail;
}