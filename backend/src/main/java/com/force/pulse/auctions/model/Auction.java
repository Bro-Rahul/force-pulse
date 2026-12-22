package com.force.pulse.auctions.model;

import com.force.pulse.tournamentCategory.model.AvailableSports;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "auctions")
@Getter
@Setter
@NoArgsConstructor
public class Auction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private Users owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id")
    private Tournaments tournament;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AvailableSports sport;

    /** What each team can spend, in whole rupees. */
    private long purse;

    private int minPlayers;

    private int maxPlayers;

    /** No player starts below this, so it is also what a team must keep back for each player it still needs. */
    private long basePrice;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private List<BidStep> bidSteps;

    /** How many times each team may use Right to Match. 0 turns it off. */
    private int rtmCards;

    /** Set while Right to Match is being decided. The status stays BIDDING until then. */
    @Enumerated(EnumType.STRING)
    private RtmStage rtmStage;

    /** What the auctioneer is asking for, when it's more than the next bid has to be. */
    private Long askingBid;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private List<PlayerField> playerFields = List.of();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private ScreenLayout layout = ScreenLayout.DEFAULT;

    /** Secret part of the overlay's address. */
    @Column(nullable = false, unique = true)
    private String overlayToken = UUID.randomUUID().toString();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OverlayView overlayView = OverlayView.PLAYER;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LiveStatus status = LiveStatus.IDLE;

    /** On the block now, or just sold or passed. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_player_id")
    private AuctionPlayer currentPlayer;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public boolean isCurrent(AuctionPlayer player) {
        return currentPlayer != null && currentPlayer.getId().equals(player.getId());
    }
}
