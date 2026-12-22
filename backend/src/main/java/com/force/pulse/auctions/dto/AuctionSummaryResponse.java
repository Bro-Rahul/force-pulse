package com.force.pulse.auctions.dto;

import com.force.pulse.tournamentCategory.model.AvailableSports;

public record AuctionSummaryResponse(Long id, String name, AvailableSports sport, String tournamentName, long teams,
        long players, long sold) {
}
