package com.force.pulse.auctions.mapper;

import java.util.List;
import java.util.Map;

import org.mapstruct.BeanMapping;
import org.mapstruct.CollectionMappingStrategy;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.auctions.dto.AuctionCategoryRequest;
import com.force.pulse.auctions.dto.AuctionPlayerRequest;
import com.force.pulse.auctions.dto.AuctionRequest;
import com.force.pulse.auctions.dto.AuctionResponse;
import com.force.pulse.auctions.dto.AuctionTeamRequest;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.model.AuctionBid;
import com.force.pulse.auctions.model.AuctionCategory;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.auctions.service.AuctionBoard;
import com.force.pulse.auctions.service.PlayerFile;
import com.force.pulse.common.mapper.TextMapper;
import com.force.pulse.tournaments.model.Tournaments;

/**
 * Saves auction requests, and makes the owner's response. The service checks the rules first.
 *
 * TARGET_IMMUTABLE replaces a saved list or map instead of clearing it, because the defaults (Map.of()) can't be
 * cleared.
 */
@Mapper(componentModel = "spring", uses = TextMapper.class, collectionMappingStrategy = CollectionMappingStrategy.TARGET_IMMUTABLE)
public interface AuctionMapper {

    // ---- saving

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "name", source = "request.name", qualifiedByName = "trim")
    @Mapping(target = "sport", source = "request.sport")
    @Mapping(target = "tournament", source = "tournament")
    @Mapping(target = "purse", source = "request.purse")
    @Mapping(target = "minPlayers", source = "request.minPlayers")
    @Mapping(target = "maxPlayers", source = "request.maxPlayers")
    @Mapping(target = "basePrice", source = "request.basePrice")
    @Mapping(target = "bidSteps", source = "sortedSteps")
    @Mapping(target = "rtmCards", source = "request.rtmCards")
    void updateRules(AuctionRequest request, Tournaments tournament, List<BidStep> sortedSteps,
            @MappingTarget Auction auction);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "auction", source = "auction")
    @Mapping(target = "name", source = "request.name", qualifiedByName = "trim")
    @Mapping(target = "shortCode", source = "request.shortCode")
    @Mapping(target = "logo", source = "logo")
    void updateTeam(AuctionTeamRequest request, Auction auction, String logo, @MappingTarget AuctionTeam team);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "auction", source = "auction")
    @Mapping(target = "name", source = "request.name", qualifiedByName = "trim")
    @Mapping(target = "basePrice", source = "request.basePrice")
    void updateCategory(AuctionCategoryRequest request, Auction auction, @MappingTarget AuctionCategory category);

    /** A category named in an imported file. It starts with the auction's lowest price. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "auction", source = "auction")
    @Mapping(target = "name", source = "categoryName")
    @Mapping(target = "basePrice", source = "auction.basePrice")
    AuctionCategory toCategory(String categoryName, Auction auction);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "auction", source = "auction")
    @Mapping(target = "name", source = "request.name", qualifiedByName = "trim")
    @Mapping(target = "category", source = "category")
    @Mapping(target = "role", source = "request.role", qualifiedByName = "trimToNull")
    @Mapping(target = "basePrice", source = "price")
    @Mapping(target = "previousTeam", source = "previousTeam")
    @Mapping(target = "details", source = "knownDetails")
    @Mapping(target = "photo", source = "photo")
    void updatePlayer(AuctionPlayerRequest request, Auction auction, AuctionCategory category, long price,
            AuctionTeam previousTeam, Map<String, String> knownDetails, String photo,
            @MappingTarget AuctionPlayer player);

    /** A player from an imported file. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "auction", source = "auction")
    @Mapping(target = "name", source = "row.name")
    @Mapping(target = "category", source = "category")
    @Mapping(target = "role", source = "row.role")
    @Mapping(target = "basePrice", source = "price")
    @Mapping(target = "previousTeam", source = "previousTeam")
    @Mapping(target = "details", source = "row.details")
    AuctionPlayer toPlayer(PlayerFile.Row row, Auction auction, AuctionCategory category, long price,
            AuctionTeam previousTeam);

    // ---- the owner's response

    @Mapping(target = ".", source = "auction")
    @Mapping(target = "tournamentId", source = "auction.tournament.id")
    @Mapping(target = "tournamentName", source = "auction.tournament.name")
    @Mapping(target = "currentPlayerId", source = "auction.currentPlayer.id")
    @Mapping(target = "nextBid", expression = "java(board.nextBid())")
    @Mapping(target = "asking", expression = "java(board.asking())")
    @Mapping(target = "raiseTo", expression = "java(board.raiseTo())")
    @Mapping(target = "lowerTo", expression = "java(board.lowerTo())")
    @Mapping(target = "rtmTeamId", expression = "java(rtmTeamId(board))")
    @Mapping(target = "rtmCanMatch", expression = "java(board.rtmCanMatch())")
    @Mapping(target = "teams", expression = "java(toTeams(board))")
    AuctionResponse toResponse(AuctionBoard board);

    @Mapping(target = "teamId", source = "team.id")
    AuctionResponse.Bid toBid(AuctionBid bid);

    AuctionResponse.Category toCategoryResponse(AuctionCategory category);

    @Mapping(target = "categoryId", source = "category.id")
    @Mapping(target = "teamId", source = "team.id")
    @Mapping(target = "previousTeamId", source = "previousTeam.id")
    AuctionResponse.Player toPlayerResponse(AuctionPlayer player);

    @Mapping(target = "spent", expression = "java(board.spent(team))")
    @Mapping(target = "remaining", expression = "java(board.remaining(team))")
    @Mapping(target = "players", expression = "java(board.squadSize(team))")
    @Mapping(target = "maxBid", expression = "java(board.maxBid(team))")
    @Mapping(target = "rtmLeft", expression = "java(board.rtmLeft(team))")
    AuctionResponse.Team toTeam(AuctionTeam team, AuctionBoard board);

    /** What a team has spent and can still bid depends on the whole auction. */
    default List<AuctionResponse.Team> toTeams(AuctionBoard board) {
        return board.teams().stream().map(team -> toTeam(team, board)).toList();
    }

    default Long rtmTeamId(AuctionBoard board) {
        AuctionTeam team = board.rtmTeam();
        return team == null ? null : team.getId();
    }
}
