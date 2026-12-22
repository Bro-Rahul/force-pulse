package com.force.pulse.auctions.model;

import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "auction_players")
@Getter
@Setter
@NoArgsConstructor
public class AuctionPlayer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auction_id", nullable = false)
    private Auction auction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private AuctionCategory category;

    @Column(nullable = false)
    private String name;

    private String role;

    private String photo;

    private long basePrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PlayerStatus status = PlayerStatus.PENDING;

    /** The buyer. Set, like soldPrice, only while the player is sold. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id")
    private AuctionTeam team;

    private Long soldPrice;

    private boolean soldByRtm;

    /** The team that may use Right to Match on this player. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_team_id")
    private AuctionTeam previousTeam;

    /** Values for the auction's player fields, by field key. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private Map<String, String> details = Map.of();

    public void sellTo(AuctionTeam buyer, long price, boolean byRtm) {
        status = PlayerStatus.SOLD;
        team = buyer;
        soldPrice = price;
        soldByRtm = byRtm;
    }

    /** Clears any sale. */
    public void mark(PlayerStatus newStatus) {
        status = newStatus;
        team = null;
        soldPrice = null;
        soldByRtm = false;
    }
}
