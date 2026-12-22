package com.force.pulse.auctions.repository;

import com.force.pulse.auctions.model.AuctionTeam;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionTeamRepo extends JpaRepository<AuctionTeam, Long> {

    List<AuctionTeam> findByAuction_IdOrderById(Long auctionId);

    Optional<AuctionTeam> findByIdAndAuction_Id(Long id, Long auctionId);
}
