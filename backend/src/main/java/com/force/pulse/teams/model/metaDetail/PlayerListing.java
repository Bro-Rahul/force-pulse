package com.force.pulse.teams.model.metaDetail;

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
