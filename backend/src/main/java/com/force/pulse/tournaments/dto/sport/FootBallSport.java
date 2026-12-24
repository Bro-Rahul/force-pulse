package com.force.pulse.tournaments.dto.sport;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FootBallSport {

    @NotBlank
    private String teamVariation;

    @NotBlank
    private String matchDuration;
}
