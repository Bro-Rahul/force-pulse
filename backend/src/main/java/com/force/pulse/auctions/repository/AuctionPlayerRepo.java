package com.force.pulse.auctions.repository;

import com.force.pulse.auctions.model.AuctionPlayer;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionPlayerRepo extends JpaRepository<AuctionPlayer, Long> {

    @EntityGraph(attributePaths = { "category", "team", "previousTeam" })
    List<AuctionPlayer> findByAuction_IdOrderById(Long auctionId);

    Optional<AuctionPlayer> findByIdAndAuction_Id(Long id, Long auctionId);
}
