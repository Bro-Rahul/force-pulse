package com.force.pulse.auctions.service;

import com.force.pulse.auctions.dto.AuctionResponse;
import com.force.pulse.auctions.dto.OverlayResponse;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.model.AuctionBid;
import com.force.pulse.auctions.model.AuctionCategory;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.auctions.model.LiveStatus;
import java.util.Comparator;
import java.util.List;

/** An auction with everything in it, and the sums and limits that follow from that. */
record AuctionBoard(Auction auction, List<AuctionTeam> teams, List<AuctionCategory> categories,
        List<AuctionPlayer> players, List<AuctionBid> bids) {

    int squadSize(AuctionTeam team) {
        return (int) bought(team).count();
    }

    long spent(AuctionTeam team) {
        return bought(team).mapToLong(AuctionPlayer::getSoldPrice).sum();
    }

    long remaining(AuctionTeam team) {
        return auction.getPurse() - spent(team);
    }

    /** The most a team can bid and still afford the lowest price for every other player it must have. */
    long maxBid(AuctionTeam team) {
        int squad = squadSize(team);
        if (squad >= auction.getMaxPlayers())
            return 0;
        int stillNeeded = Math.max(0, auction.getMinPlayers() - squad - 1);
        return Math.max(0, remaining(team) - stillNeeded * auction.getBasePrice());
    }

    AuctionBid currentBid() {
        return bids.isEmpty() ? null : bids.getFirst();
    }

    /** Null when nobody is on the block. */
    Long nextBid() {
        if (auction.getStatus() != LiveStatus.BIDDING)
            return null;
        if (currentBid() == null)
            return auction.getCurrentPlayer().getBasePrice();
        return currentBid().getAmount() + stepAt(currentBid().getAmount());
    }

    /** What a team that bids now pays. Null when nobody is on the block. */
    Long asking() {
        Long next = nextBid();
        return next == null || auction.getAskingBid() == null ? next : (Long) Math.max(next, auction.getAskingBid());
    }

    private long stepAt(long amount) {
        return auction.getBidSteps().stream().filter(item -> item.from() <= amount)
                .max(Comparator.comparingLong(BidStep::from)).orElseThrow().step();
    }

    /** One step above the asking price; null when no team could pay it. */
    Long raiseTo() {
        if (asking() == null)
            return null;
        long amount = asking() + stepAt(asking());
        return teams.stream().anyMatch(team -> maxBid(team) >= amount) ? (Long) amount : null;
    }

    /** One step below the asking price; null when it's already the least the next bid can be. */
    Long lowerTo() {
        if (asking() == null || asking().equals(nextBid()))
            return null;
        return Math.max(nextBid(), asking() - stepAt(asking() - 1));
    }

    int rtmLeft(AuctionTeam team) {
        return auction.getRtmCards() - (int) bought(team).filter(AuctionPlayer::isSoldByRtm).count();
    }

    /** The current player's previous team, if it has a card left and hasn't won the bidding itself. */
    AuctionTeam rtmTeam() {
        if (nextBid() == null || currentBid() == null)
            return null;
        AuctionTeam previous = auction.getCurrentPlayer().getPreviousTeam();
        if (previous == null || previous.getId().equals(currentBid().getTeam().getId()))
            return null;
        return rtmLeft(previous) > 0 ? previous : null;
    }

    boolean rtmCanMatch() {
        return rtmTeam() != null && maxBid(rtmTeam()) >= currentBid().getAmount();
    }

    private java.util.stream.Stream<AuctionPlayer> bought(AuctionTeam team) {
        return players.stream()
                .filter(player -> player.getTeam() != null && player.getTeam().getId().equals(team.getId()));
    }

    AuctionResponse toResponse() {
        var tournament = auction.getTournament();
        var current = auction.getCurrentPlayer();
        return new AuctionResponse(auction.getId(), auction.getName(), auction.getSport(),
                tournament == null ? null : tournament.getId(), tournament == null ? null : tournament.getName(),
                auction.getPurse(), auction.getMinPlayers(), auction.getMaxPlayers(), auction.getBasePrice(),
                auction.getBidSteps(), auction.getRtmCards(), auction.getPlayerFields(), auction.getLayout(),
                auction.getOverlayToken(), auction.getOverlayView(), auction.getStatus(),
                current == null ? null : current.getId(), nextBid(), asking(), raiseTo(), lowerTo(),
                auction.getRtmStage(), rtmTeam() == null ? null : rtmTeam().getId(), rtmCanMatch(),
                bids.stream().map(bid -> new AuctionResponse.Bid(bid.getTeam().getId(), bid.getAmount())).toList(),
                teams.stream().map(team -> new AuctionResponse.Team(team.getId(), team.getName(),
                        team.getShortCode(), team.getLogo(), spent(team), remaining(team), squadSize(team),
                        maxBid(team), rtmLeft(team))).toList(),
                categories.stream().map(category -> new AuctionResponse.Category(category.getId(),
                        category.getName(), category.getBasePrice())).toList(),
                players.stream().map(player -> new AuctionResponse.Player(player.getId(), player.getName(),
                        player.getCategory() == null ? null : player.getCategory().getId(), player.getRole(),
                        player.getPhoto(), player.getBasePrice(), player.getStatus(),
                        player.getTeam() == null ? null : player.getTeam().getId(), player.getSoldPrice(),
                        player.isSoldByRtm(),
                        player.getPreviousTeam() == null ? null : player.getPreviousTeam().getId(),
                        player.getDetails()))
                        .toList());
    }

    OverlayResponse toOverlay() {
        var player = auction.getCurrentPlayer();
        var bid = currentBid();
        boolean matched = player != null && player.isSoldByRtm();
        var team = matched ? player.getTeam() : bid == null ? null : bid.getTeam();
        var layout = auction.getLayout();
        return new OverlayResponse(auction.getName(), auction.getOverlayView(), auction.getStatus(),
                player == null ? null : new OverlayResponse.Player(player.getId(), player.getName(),
                        player.getCategory() == null ? null : player.getCategory().getName(), player.getRole(),
                        player.getPhoto(), player.getBasePrice(), liveDetails(player)),
                bid == null ? null : bid.getAmount(), asking(), team == null ? null : overlayTeam(team), matched,
                auction.getRtmStage() == null || rtmTeam() == null ? null
                        : new OverlayResponse.Rtm(auction.getRtmStage(), overlayTeam(rtmTeam())),
                teams.stream().map(this::overlayTeam).toList(),
                new OverlayResponse.Look(layout.background(), layout.accent(), layout.live()));
    }

    /** Only the fields the owner put on the live layout, because anyone with its link can see them. */
    private List<OverlayResponse.Detail> liveDetails(AuctionPlayer player) {
        return auction.getPlayerFields().stream()
                .filter(field -> field.onLive() && player.getDetails().containsKey(field.key()))
                .map(field -> new OverlayResponse.Detail(field.label(), player.getDetails().get(field.key()))).toList();
    }

    private OverlayResponse.Team overlayTeam(AuctionTeam team) {
        return new OverlayResponse.Team(team.getId(), team.getName(), team.getShortCode(), team.getLogo(),
                remaining(team), squadSize(team), auction.getMaxPlayers());
    }
}
