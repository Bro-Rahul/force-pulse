package com.force.pulse.auctions.exception;

import com.force.pulse.common.exception.BusinessException;
import org.springframework.http.HttpStatus;

public class AuctionNotFoundException extends BusinessException {

    public AuctionNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND, "AUCTION_NOT_FOUND");
    }
}
