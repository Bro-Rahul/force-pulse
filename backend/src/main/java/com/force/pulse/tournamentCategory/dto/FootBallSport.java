package com.force.pulse.tournamentCategory.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FootBallSport {

    @NotBlank
    private String teamVariation;

    @NotBlank
    private String matchDuration;
}
