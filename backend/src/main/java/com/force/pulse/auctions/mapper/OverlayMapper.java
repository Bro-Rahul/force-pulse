package com.force.pulse.auctions.mapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.auctions.dto.OverlayResponse;
import com.force.pulse.auctions.model.AuctionBid;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.ScreenLayout;
import com.force.pulse.auctions.service.AuctionBoard;

/** What the public broadcast overlay shows. */
@Mapper(componentModel = "spring")
public interface OverlayMapper {

    @Mapping(target = "auctionName", source = "auction.name")
    @Mapping(target = "view", source = "auction.overlayView")
    @Mapping(target = "status", source = "auction.status")
    @Mapping(target = "player", expression = "java(currentPlayer(board))")
    @Mapping(target = "currentBid", expression = "java(currentBidAmount(board))")
    @Mapping(target = "asking", expression = "java(board.asking())")
    @Mapping(target = "leadingTeam", expression = "java(leadingTeam(board))")
    @Mapping(target = "soldByRtm", expression = "java(soldByRtm(board))")
    @Mapping(target = "rtm", expression = "java(rtm(board))")
    @Mapping(target = "teams", expression = "java(toTeams(board))")
    @Mapping(target = "look", source = "auction.layout")
    OverlayResponse toOverlay(AuctionBoard board);

    OverlayResponse.Look toLook(ScreenLayout layout);

    @Mapping(target = "id", source = "player.id")
    @Mapping(target = "category", source = "player.category.name")
    @Mapping(target = "details", source = "liveDetails")
    OverlayResponse.Player toPlayer(AuctionPlayer player, List<OverlayResponse.Detail> liveDetails);

    @Mapping(target = "remaining", expression = "java(board.remaining(team))")
    @Mapping(target = "players", expression = "java(board.squadSize(team))")
    @Mapping(target = "maxPlayers", source = "board.auction.maxPlayers")
    OverlayResponse.Team toTeam(AuctionTeam team, AuctionBoard board);

    default List<OverlayResponse.Team> toTeams(AuctionBoard board) {
        return board.teams().stream().map(team -> toTeam(team, board)).toList();
    }

    default OverlayResponse.Player currentPlayer(AuctionBoard board) {
        AuctionPlayer player = board.auction().getCurrentPlayer();
        return player == null ? null : toPlayer(player, liveDetails(board, player));
    }

    /** Only the fields the owner put on the live layout, because anyone with its link can see them. */
    default List<OverlayResponse.Detail> liveDetails(AuctionBoard board, AuctionPlayer player) {
        return board.auction().getPlayerFields().stream()
                .filter(field -> field.onLive() && player.getDetails().containsKey(field.key()))
                .map(field -> new OverlayResponse.Detail(field.label(), player.getDetails().get(field.key())))
                .toList();
    }

    default Long currentBidAmount(AuctionBoard board) {
        AuctionBid bid = board.currentBid();
        return bid == null ? null : (Long) bid.getAmount();
    }

    /** The current player was won with a Right to Match card. */
    default boolean soldByRtm(AuctionBoard board) {
        AuctionPlayer player = board.auction().getCurrentPlayer();
        return player != null && player.isSoldByRtm();
    }

    /** The highest bidder, or the team that matched them with a Right to Match card. */
    default OverlayResponse.Team leadingTeam(AuctionBoard board) {
        if (soldByRtm(board))
            return teamOrNull(board.auction().getCurrentPlayer().getTeam(), board);
        return board.currentBid() == null ? null : teamOrNull(board.currentBid().getTeam(), board);
    }

    /** Null unless Right to Match is being decided. */
    default OverlayResponse.Rtm rtm(AuctionBoard board) {
        if (board.auction().getRtmStage() == null || board.rtmTeam() == null)
            return null;
        return new OverlayResponse.Rtm(board.auction().getRtmStage(), toTeam(board.rtmTeam(), board));
    }

    private OverlayResponse.Team teamOrNull(AuctionTeam team, AuctionBoard board) {
        return team == null ? null : toTeam(team, board);
    }
}
