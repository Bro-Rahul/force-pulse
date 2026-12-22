package com.force.pulse.auctions.dto;

import java.util.Map;
import com.force.pulse.auctions.model.BidStep;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Without a base price, the player gets their category's, or else the auction's lowest. */
public record AuctionPlayerRequest(@NotBlank @Size(max = 100) String name, Long categoryId,
        @Size(max = 50) String role, @Min(1) @Max(BidStep.MAX_MONEY) Long basePrice, Long previousTeamId,
        @Size(max = 20) Map<String, @Size(max = 40) String> details) {
}
