package com.force.pulse.auctions.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AuctionTeamRequest(@NotBlank @Size(max = 60) String name,
        @NotNull @Pattern(regexp = "^[A-Z0-9]{2,5}$", message = "Use 2 to 5 letters or numbers") String shortCode) {
}
