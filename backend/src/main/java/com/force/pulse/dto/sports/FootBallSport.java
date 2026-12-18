package com.force.pulse.dto.sports;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FootBallSport {

    @NotBlank
    private String teamVariation;

    @NotBlank
    private String matchDuration;
}
