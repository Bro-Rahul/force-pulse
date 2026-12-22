package com.force.pulse.tournamentCategory.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CricketSport {

    @NotBlank
    private String cricketFormate;

    @NotBlank
    private String overs;
}
