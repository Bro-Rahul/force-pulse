package com.force.pulse.auctions.dto;

import java.util.Map;
import com.force.pulse.auctions.model.PlayerField;
import com.force.pulse.auctions.model.RtmStage;
import com.force.pulse.auctions.model.ScreenLayout;
import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.auctions.model.LiveStatus;
import com.force.pulse.auctions.model.OverlayView;
import com.force.pulse.auctions.model.PlayerStatus;
import com.force.pulse.tournamentCategory.model.AvailableSports;
import java.util.List;

/**
 * Everything the owner's pages need. nextBid is the least the next bid can be, asking what the auctioneer asks
 * for, and raiseTo and lowerTo one step either side of that. rtmTeamId is the team with a card for this player.
 */
public record AuctionResponse(Long id, String name, AvailableSports sport, Long tournamentId, String tournamentName,
        long purse, int minPlayers, int maxPlayers, long basePrice, List<BidStep> bidSteps, int rtmCards,
        List<PlayerField> playerFields, ScreenLayout layout, String overlayToken,
        OverlayView overlayView, LiveStatus status, Long currentPlayerId, Long nextBid, Long asking, Long raiseTo, Long lowerTo,
        RtmStage rtmStage, Long rtmTeamId, boolean rtmCanMatch, List<Bid> bids,
        List<Team> teams, List<Category> categories, List<Player> players) {

    /** Newest first; only the current player's. */
    public record Bid(Long teamId, long amount) {
    }

    /** maxBid is the most this team may bid now, keeping enough back to fill its squad. */
    public record Team(Long id, String name, String shortCode, String logo, long spent, long remaining, int players,
            long maxBid, int rtmLeft) {
    }

    public record Category(Long id, String name, long basePrice) {
    }

    public record Player(Long id, String name, Long categoryId, String role, String photo, long basePrice,
            PlayerStatus status, Long teamId, Long soldPrice, boolean soldByRtm, Long previousTeamId,
            Map<String, String> details) {
    }
}
