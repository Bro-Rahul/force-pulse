package com.force.pulse.auctions.service;

import com.force.pulse.auctions.exception.AuctionNotFoundException;
import com.force.pulse.auctions.mapper.OverlayMapper;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.model.AuctionBid;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.repository.AuctionBidRepo;
import com.force.pulse.auctions.repository.AuctionCategoryRepo;
import com.force.pulse.auctions.repository.AuctionPlayerRepo;
import com.force.pulse.auctions.repository.AuctionRepo;
import com.force.pulse.auctions.repository.AuctionTeamRepo;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Loads auctions for their owner, and tells the overlay when something changed. */
@Service
@RequiredArgsConstructor
public class AuctionAccess {

    private final AuctionRepo auctionRepo;
    private final AuctionTeamRepo teamRepo;
    private final AuctionCategoryRepo categoryRepo;
    private final AuctionPlayerRepo playerRepo;
    private final AuctionBidRepo bidRepo;
    private final OverlayHub overlayHub;
    private final OverlayMapper overlayMapper;

    /** For reading. */
    Auction owned(Long auctionId, Long userId) {
        return checkOwner(auctionRepo.findById(auctionId).orElseThrow(AuctionAccess::notFound), userId);
    }

    /** For changing: other changes to this auction wait until this one is done. */
    Auction lock(Long auctionId, Long userId) {
        return checkOwner(auctionRepo.findByIdForUpdate(auctionId).orElseThrow(AuctionAccess::notFound), userId);
    }

    AuctionPlayer player(Auction auction, Long playerId) {
        if (playerId == null)
            throw new IllegalArgumentException("Choose a player");
        return playerRepo.findByIdAndAuction_Id(playerId, auction.getId())
                .orElseThrow(() -> new AuctionNotFoundException("This player isn't in the auction any more"));
    }

    AuctionBoard board(Auction auction) {
        Long id = auction.getId();
        List<AuctionBid> bids = auction.getCurrentPlayer() == null ? List.of()
                : bidRepo.findByPlayer_IdOrderByIdDesc(auction.getCurrentPlayer().getId());
        return new AuctionBoard(auction, teamRepo.findByAuction_IdOrderById(id),
                categoryRepo.findByAuction_IdOrderById(id), playerRepo.findByAuction_IdOrderById(id), bids);
    }

    /** Call inside the transaction: the overlay is updated once the change is saved. */
    void changed(Auction auction) {
        var state = overlayMapper.toOverlay(board(auction));
        Long id = auction.getId();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                overlayHub.send(id, state);
            }
        });
    }

    private static Auction checkOwner(Auction auction, Long userId) {
        if (!auction.getOwner().getId().equals(userId))
            throw new AccessDeniedException("Only the auction's owner can do this");
        return auction;
    }

    private static AuctionNotFoundException notFound() {
        return new AuctionNotFoundException("This auction doesn't exist");
    }
}
