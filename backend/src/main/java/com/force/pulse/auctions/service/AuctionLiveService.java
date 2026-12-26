package com.force.pulse.auctions.service;

import com.force.pulse.auctions.model.RtmStage;
import com.force.pulse.auctions.dto.AuctionCommandRequest;
import com.force.pulse.auctions.dto.AuctionResponse;
import com.force.pulse.auctions.mapper.AuctionMapper;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.model.AuctionBid;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.auctions.model.LiveStatus;
import com.force.pulse.auctions.model.PlayerStatus;
import com.force.pulse.auctions.repository.AuctionBidRepo;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The auctioneer's actions. Each one is checked against the rules, saved, and shown on the overlay. */
@Service
@RequiredArgsConstructor
public class AuctionLiveService {

    private final AuctionAccess access;
    private final AuctionBidRepo bidRepo;
    private final AuctionMapper mapper;

    @Transactional
    public AuctionResponse run(Long auctionId, Long userId, AuctionCommandRequest command) {
        Auction auction = access.lock(auctionId, userId);
        AuctionBoard board = access.board(auction);
        switch (command.action()) {
            case SELECT_PLAYER -> selectPlayer(board, access.player(auction, command.playerId()));
            case BID -> bid(board, command.teamId(), command.amount());
            case ASK -> ask(board, command.amount());
            case RTM_YES -> rtmYes(board, command.amount());
            case RTM_NO -> rtmNo(board);
            case UNDO -> undo(board);
            case SOLD -> sold(board);
            case UNSOLD -> unsold(board);
            case RETURN_PLAYER -> returnPlayer(board, access.player(auction, command.playerId()));
            case RETURN_ALL_UNSOLD -> returnAllUnsold(board);
            case SWITCH_OVERLAY -> {
                if (command.overlayView() == null)
                    throw new IllegalArgumentException("Choose what the overlay shows");
                auction.setOverlayView(command.overlayView());
            }
        }
        access.changed(auction);
        return mapper.toResponse(access.board(auction));
    }

    private void selectPlayer(AuctionBoard board, AuctionPlayer player) {
        Auction auction = board.auction();
        if (board.teams().size() < 2)
            throw new IllegalArgumentException("Add at least 2 teams before you start");
        if (auction.getStatus() == LiveStatus.BIDDING && board.currentBid() != null)
            throw new IllegalArgumentException(
                    "Finish " + auction.getCurrentPlayer().getName() + " first: mark them sold, or undo the bids");
        if (player.getStatus() != PlayerStatus.PENDING)
            throw new IllegalArgumentException(player.getName() + " isn't in the queue. Return them to it first.");
        // Bids left from an earlier round.
        bidRepo.deleteByPlayer_Id(player.getId());
        auction.setCurrentPlayer(player);
        auction.setAskingBid(null);
        auction.setStatus(LiveStatus.BIDDING);
    }

    private void bid(AuctionBoard board, Long teamId, Long amount) {
        AuctionPlayer player = playerOnBlock(board);
        checkNoRtm(board.auction());
        AuctionTeam team = board.teams().stream().filter(item -> item.getId().equals(teamId)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Choose a team from this auction"));
        AuctionBid current = board.currentBid();
        if (current != null && current.getTeam().getId().equals(teamId))
            throw new IllegalArgumentException(team.getName() + " already has the highest bid");
        long bid = amount == null ? board.asking() : amount;
        checkAmount(board, team, bid);
        bidRepo.save(new AuctionBid(player, team, bid));
        board.auction().setAskingBid(null);
    }

    private static void checkAmount(AuctionBoard board, AuctionTeam team, long bid) {
        checkAtLeastNext(board, bid);
        if (board.squadSize(team) >= board.auction().getMaxPlayers())
            throw new IllegalArgumentException(team.getName() + " already has a full squad");
        long most = board.maxBid(team);
        if (bid > most)
            throw new IllegalArgumentException(team.getName() + " can bid up to " + Money.format(most)
                    + ", to keep enough for the rest of its squad");
    }

    private static void checkAtLeastNext(AuctionBoard board, long bid) {
        if (bid < board.nextBid() || bid > BidStep.MAX_MONEY)
            throw new IllegalArgumentException("The next bid must be at least " + Money.format(board.nextBid()));
    }

    /** Only changes the price on the screens. No team is held to it until it bids. */
    private void ask(AuctionBoard board, Long amount) {
        playerOnBlock(board);
        if (board.auction().getRtmStage() != RtmStage.FINAL_BID)
            checkNoRtm(board.auction());
        if (amount == null)
            throw new IllegalArgumentException("Enter an amount");
        checkAtLeastNext(board, amount);
        board.auction().setAskingBid(amount);
    }

    private void rtmYes(AuctionBoard board, Long amount) {
        Auction auction = board.auction();
        AuctionBid highest = board.currentBid();
        switch (rtmStage(auction)) {
            case OFFER -> auction.setRtmStage(RtmStage.FINAL_BID);
            case FINAL_BID -> {
                long bid = amount == null ? board.asking() : amount;
                checkAmount(board, highest.getTeam(), bid);
                bidRepo.save(new AuctionBid(auction.getCurrentPlayer(), highest.getTeam(), bid));
                auction.setAskingBid(null);
                auction.setRtmStage(RtmStage.MATCH);
            }
            case MATCH -> {
                if (!board.rtmCanMatch())
                    throw new IllegalArgumentException(board.rtmTeam().getName() + " can't afford this bid");
                sell(auction, board.rtmTeam(), highest.getAmount(), true);
            }
        }
    }

    private void rtmNo(AuctionBoard board) {
        AuctionBid highest = board.currentBid();
        // Without a final bid, the previous team takes the player for the bid it has already matched.
        if (rtmStage(board.auction()) == RtmStage.FINAL_BID)
            sell(board.auction(), board.rtmTeam(), highest.getAmount(), true);
        else
            sell(board.auction(), highest.getTeam(), highest.getAmount(), false);
    }

    private static RtmStage rtmStage(Auction auction) {
        if (auction.getRtmStage() == null)
            throw new IllegalArgumentException("Right to Match isn't open");
        return auction.getRtmStage();
    }

    /** Changing the bids, teams or rules halfway through would change who may match what. */
    static void checkNoRtm(Auction auction) {
        if (auction.getRtmStage() != null)
            throw new IllegalArgumentException("Finish Right to Match first");
    }

    private static void sell(Auction auction, AuctionTeam team, long price, boolean byRtm) {
        auction.getCurrentPlayer().sellTo(team, price, byRtm);
        auction.setStatus(LiveStatus.SOLD);
        auction.setRtmStage(null);
        auction.setAskingBid(null);
    }

    private void undo(AuctionBoard board) {
        Auction auction = board.auction();
        switch (auction.getStatus()) {
            case IDLE -> throw new IllegalArgumentException("There's nothing to undo");
            case SOLD, UNSOLD -> {
                auction.getCurrentPlayer().mark(PlayerStatus.PENDING);
                auction.setStatus(LiveStatus.BIDDING);
            }
            case BIDDING -> {
                auction.setAskingBid(null);
                RtmStage stage = auction.getRtmStage();
                if (stage == RtmStage.OFFER || stage == RtmStage.FINAL_BID) {
                    auction.setRtmStage(stage == RtmStage.OFFER ? null : RtmStage.OFFER);
                    return;
                }
                if (stage == RtmStage.MATCH)
                    auction.setRtmStage(RtmStage.FINAL_BID);
                if (board.currentBid() == null)
                    clearBlock(auction);
                else
                    bidRepo.delete(board.currentBid());
            }
        }
    }

    private void sold(AuctionBoard board) {
        playerOnBlock(board);
        AuctionBid winning = board.currentBid();
        if (winning == null)
            throw new IllegalArgumentException("Nobody has bid yet. Take a bid, or mark the player unsold.");
        checkNoRtm(board.auction());
        // The player's previous team gets the chance to match first.
        if (board.rtmCanMatch())
            board.auction().setRtmStage(RtmStage.OFFER);
        else
            sell(board.auction(), winning.getTeam(), winning.getAmount(), false);
    }

    private void unsold(AuctionBoard board) {
        AuctionPlayer player = playerOnBlock(board);
        if (board.currentBid() != null)
            throw new IllegalArgumentException("There is a bid. Mark the player sold, or undo the bids first.");
        player.mark(PlayerStatus.UNSOLD);
        board.auction().setStatus(LiveStatus.UNSOLD);
    }

    private void returnPlayer(AuctionBoard board, AuctionPlayer player) {
        if (player.getStatus() == PlayerStatus.PENDING)
            throw new IllegalArgumentException(player.getName() + " is already in the queue");
        player.mark(PlayerStatus.PENDING);
        if (board.auction().isCurrent(player))
            clearBlock(board.auction());
    }

    private void returnAllUnsold(AuctionBoard board) {
        List<AuctionPlayer> unsold = board.players().stream()
                .filter(player -> player.getStatus() == PlayerStatus.UNSOLD).toList();
        if (unsold.isEmpty())
            throw new IllegalArgumentException("There are no unsold players");
        unsold.forEach(player -> player.mark(PlayerStatus.PENDING));
        if (board.auction().getStatus() == LiveStatus.UNSOLD)
            clearBlock(board.auction());
    }

    private static AuctionPlayer playerOnBlock(AuctionBoard board) {
        if (board.auction().getStatus() != LiveStatus.BIDDING)
            throw new IllegalArgumentException("Choose a player first");
        return board.auction().getCurrentPlayer();
    }

    private static void clearBlock(Auction auction) {
        auction.setCurrentPlayer(null);
        auction.setAskingBid(null);
        auction.setStatus(LiveStatus.IDLE);
    }
}
