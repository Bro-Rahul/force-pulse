package com.force.pulse.auctions.repository;

import com.force.pulse.auctions.dto.AuctionSummaryResponse;
import com.force.pulse.auctions.model.Auction;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuctionRepo extends JpaRepository<Auction, Long> {

    /** Locked, so two clicks on the host screen can't both be applied to the same bid. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Auction a WHERE a.id = :id")
    Optional<Auction> findByIdForUpdate(@Param("id") Long id);

    Optional<Auction> findByOverlayToken(String overlayToken);

    @Query("""
            SELECT new com.force.pulse.auctions.dto.AuctionSummaryResponse(
                a.id, a.name, a.sport, t.name,
                (SELECT COUNT(x) FROM AuctionTeam x WHERE x.auction = a),
                (SELECT COUNT(p) FROM AuctionPlayer p WHERE p.auction = a),
                (SELECT COUNT(s) FROM AuctionPlayer s WHERE s.auction = a AND s.status = SOLD)
            )
            FROM Auction a
            LEFT JOIN a.tournament t
            WHERE a.owner.id = :ownerId
            ORDER BY a.id DESC
            """)
    List<AuctionSummaryResponse> listForOwner(@Param("ownerId") Long ownerId);
}
