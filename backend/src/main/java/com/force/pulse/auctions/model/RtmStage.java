package com.force.pulse.auctions.model;

/** The steps of Right to Match, once the bidding on a player with a previous team is over. */
public enum RtmStage {
    /** The previous team may use its card on the winning bid. */
    OFFER,
    /** It does, so the winning team may make one final, higher bid. */
    FINAL_BID,
    /** It did, so the previous team matches that or lets the player go. */
    MATCH
}
