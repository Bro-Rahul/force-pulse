package com.force.pulse.auctions.service;

/** Whole rupees with Indian grouping: 1250000 → "₹12,50,000". */
final class Money {

    private Money() {
    }

    /** By hand, because Java's own number formats only group in threes. */
    static String format(long rupees) {
        return "\u20B9" + Long.toString(rupees).replaceAll("(?<=\\d)(?=(\\d\\d)*\\d{3}$)", ",");
    }
}
