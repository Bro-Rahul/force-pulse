package com.force.pulse.models.teams.teamMetaDetail;

import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class FootBallMetaDetail {

    private Map<Long, PlayerListing> playListing;

    private JsonNode otherDetail;
}
