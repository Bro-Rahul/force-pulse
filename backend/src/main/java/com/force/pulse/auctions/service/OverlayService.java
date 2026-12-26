package com.force.pulse.auctions.service;

import com.force.pulse.auctions.exception.AuctionNotFoundException;
import com.force.pulse.auctions.mapper.OverlayMapper;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.repository.AuctionRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/** The public broadcast overlay, found by its secret token. */
@Service
@RequiredArgsConstructor
public class OverlayService {

    private final AuctionRepo auctionRepo;
    private final AuctionAccess access;
    private final OverlayHub overlayHub;
    private final OverlayMapper overlayMapper;

    @Transactional(readOnly = true)
    public SseEmitter open(String token) {
        Auction auction = auctionRepo.findByOverlayToken(token)
                .orElseThrow(() -> new AuctionNotFoundException("This overlay link no longer works"));
        return overlayHub.open(auction.getId(), overlayMapper.toOverlay(access.board(auction)));
    }
}
