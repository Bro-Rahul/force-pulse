package com.force.pulse.models.teams.teamMetaDetail;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class PlayerListing {
    private Long playerId;

    private String standing;

    private String playerDetails;
}
