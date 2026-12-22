package com.force.pulse.auctions.dto;

import com.force.pulse.auctions.model.BidStep;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AuctionCategoryRequest(@NotBlank @Size(max = 50) String name,
        @Min(1) @Max(BidStep.MAX_MONEY) long basePrice) {
}
