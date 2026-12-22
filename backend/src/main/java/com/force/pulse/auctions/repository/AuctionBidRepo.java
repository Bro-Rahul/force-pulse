package com.force.pulse.auctions.repository;

import com.force.pulse.auctions.model.AuctionBid;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionBidRepo extends JpaRepository<AuctionBid, Long> {

    /** Newest first, so the first one is the current bid. */
    @EntityGraph(attributePaths = "team")
    List<AuctionBid> findByPlayer_IdOrderByIdDesc(Long playerId);

    void deleteByPlayer_Id(Long playerId);
}
