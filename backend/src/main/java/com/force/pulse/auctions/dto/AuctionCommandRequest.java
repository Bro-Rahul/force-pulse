package com.force.pulse.auctions.dto;

import com.force.pulse.auctions.model.OverlayView;
import jakarta.validation.constraints.NotNull;

/** One click on the host screen. Which of the other fields are needed depends on the action. */
public record AuctionCommandRequest(@NotNull Action action, Long playerId, Long teamId, Long amount,
        OverlayView overlayView) {

    public enum Action {
        /** Puts playerId on the block. */
        SELECT_PLAYER,
        /** Bids for teamId: amount, or the next step when there is none. */
        BID,
        /** Asks for amount, which the next team to bid then takes. */
        ASK,
        /** Goes on with Right to Match: the card is used, a final bid of amount is made, or that is matched. */
        RTM_YES,
        /** The card isn't used, there is no final bid, or it isn't matched. */
        RTM_NO,
        /** Takes back the last bid, or the last SOLD or UNSOLD. */
        UNDO,
        SOLD,
        UNSOLD,
        /** Puts a sold or unsold playerId back in the queue. */
        RETURN_PLAYER,
        /** Puts every unsold player back in the queue for another round. */
        RETURN_ALL_UNSOLD,
        SWITCH_OVERLAY
    }
}
