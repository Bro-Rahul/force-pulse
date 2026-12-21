package com.force.pulse.tournamentCategory.dto;

import jakarta.validation.constraints.NotBlank;

public class CricketSport {

    @NotBlank
    private String cricketFormate;

    @NotBlank
    private String overs;
}
