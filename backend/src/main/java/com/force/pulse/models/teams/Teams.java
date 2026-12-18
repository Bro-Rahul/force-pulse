package com.force.pulse.models.teams;

import java.util.List;

import com.force.pulse.models.tournaments.TournamentCategoryAndTeams;
import com.force.pulse.models.users.Users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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

    @Column(nullable = false)
    private String name;

    private String banner;

    @ManyToOne
    private Users teamAdmin;

    @OneToMany(mappedBy = "team")
    List<TournamentCategoryAndTeams> participatedTournaments;
}
