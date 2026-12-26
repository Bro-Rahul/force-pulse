package com.force.pulse.auctions.service;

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
public record AuctionBoard(Auction auction, List<AuctionTeam> teams, List<AuctionCategory> categories,
        List<AuctionPlayer> players, List<AuctionBid> bids) {

    public int squadSize(AuctionTeam team) {
        return (int) bought(team).count();
    }

    public long spent(AuctionTeam team) {
        return bought(team).mapToLong(AuctionPlayer::getSoldPrice).sum();
    }

    public long remaining(AuctionTeam team) {
        return auction.getPurse() - spent(team);
    }

    /** The most a team can bid and still afford the lowest price for every other player it must have. */
    public long maxBid(AuctionTeam team) {
        int squad = squadSize(team);
        if (squad >= auction.getMaxPlayers())
            return 0;
        int stillNeeded = Math.max(0, auction.getMinPlayers() - squad - 1);
        return Math.max(0, remaining(team) - stillNeeded * auction.getBasePrice());
    }

    public AuctionBid currentBid() {
        return bids.isEmpty() ? null : bids.getFirst();
    }

    /** Null when nobody is on the block. */
    public Long nextBid() {
        if (auction.getStatus() != LiveStatus.BIDDING)
            return null;
        if (currentBid() == null)
            return auction.getCurrentPlayer().getBasePrice();
        return currentBid().getAmount() + stepAt(currentBid().getAmount());
    }

    /** What a team that bids now pays. Null when nobody is on the block. */
    public Long asking() {
        Long next = nextBid();
        return next == null || auction.getAskingBid() == null ? next : (Long) Math.max(next, auction.getAskingBid());
    }

    private long stepAt(long amount) {
        return auction.getBidSteps().stream().filter(item -> item.from() <= amount)
                .max(Comparator.comparingLong(BidStep::from)).orElseThrow().step();
    }

    /** One step above the asking price; null when no team could pay it. */
    public Long raiseTo() {
        if (asking() == null)
            return null;
        long amount = asking() + stepAt(asking());
        return teams.stream().anyMatch(team -> maxBid(team) >= amount) ? (Long) amount : null;
    }

    /** One step below the asking price; null when it's already the least the next bid can be. */
    public Long lowerTo() {
        if (asking() == null || asking().equals(nextBid()))
            return null;
        return Math.max(nextBid(), asking() - stepAt(asking() - 1));
    }

    public int rtmLeft(AuctionTeam team) {
        return auction.getRtmCards() - (int) bought(team).filter(AuctionPlayer::isSoldByRtm).count();
    }

    /** The current player's previous team, if it has a card left and hasn't won the bidding itself. */
    public AuctionTeam rtmTeam() {
        if (nextBid() == null || currentBid() == null)
            return null;
        AuctionTeam previous = auction.getCurrentPlayer().getPreviousTeam();
        if (previous == null || previous.getId().equals(currentBid().getTeam().getId()))
            return null;
        return rtmLeft(previous) > 0 ? previous : null;
    }

    public boolean rtmCanMatch() {
        return rtmTeam() != null && maxBid(rtmTeam()) >= currentBid().getAmount();
    }

    private java.util.stream.Stream<AuctionPlayer> bought(AuctionTeam team) {
        return players.stream()
                .filter(player -> player.getTeam() != null && player.getTeam().getId().equals(team.getId()));
    }
}
