package com.force.pulse.auctions.dto;

import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Creates an auction or replaces its rules. Money is in whole rupees. */
public record AuctionRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull AvailableSports sport,
        Long tournamentId,
        @Min(1) @Max(BidStep.MAX_MONEY) long purse,
        @Min(1) @Max(100) int minPlayers,
        @Min(1) @Max(100) int maxPlayers,
        @Min(1) @Max(BidStep.MAX_MONEY) long basePrice,
        @Min(0) @Max(20) int rtmCards,
        @NotEmpty @Size(max = 10) @Valid List<@NotNull BidStep> bidSteps) {
}
