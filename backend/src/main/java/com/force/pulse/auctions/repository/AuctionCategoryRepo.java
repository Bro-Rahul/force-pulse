package com.force.pulse.auctions.repository;

import com.force.pulse.auctions.model.AuctionCategory;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionCategoryRepo extends JpaRepository<AuctionCategory, Long> {

    List<AuctionCategory> findByAuction_IdOrderById(Long auctionId);

    Optional<AuctionCategory> findByIdAndAuction_Id(Long id, Long auctionId);
}
