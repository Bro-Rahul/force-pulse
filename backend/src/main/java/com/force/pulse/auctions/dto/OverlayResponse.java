package com.force.pulse.auctions.dto;

import com.force.pulse.auctions.model.RtmStage;
import com.force.pulse.auctions.model.ScreenLayout;
import com.force.pulse.auctions.model.LiveStatus;
import com.force.pulse.auctions.model.OverlayView;
import java.util.List;

/** What the broadcast overlay shows. Anyone with the overlay's link can see it. */
public record OverlayResponse(String auctionName, OverlayView view, LiveStatus status, Player player,
        Long currentBid, Long asking, Team leadingTeam, boolean soldByRtm, Rtm rtm,
        List<Team> teams, Look look) {

    public record Player(Long id, String name, String category, String role, String photo, long basePrice,
            List<Detail> details) {
    }

    public record Detail(String label, String value) {
    }

    /** Right to Match being decided. */
    public record Rtm(RtmStage stage, Team team) {
    }

    public record Look(String background, String accent, ScreenLayout.Live live) {
    }

    public record Team(Long id, String name, String shortCode, String logo, long remaining, int players,
            int maxPlayers) {
    }
}
