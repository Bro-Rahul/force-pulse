package com.force.pulse.auctions.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/** Once the bid reaches {@code from}, each new bid adds {@code step}. The first step starts from 0. */
public record BidStep(@Min(0) @Max(MAX_MONEY) long from, @Min(1) @Max(MAX_MONEY) long step) {

    /** Far above any real purse, and small enough that adding amounts can't overflow. */
    public static final long MAX_MONEY = 1_000_000_000_000L;
}
