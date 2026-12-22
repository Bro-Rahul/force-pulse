package com.force.pulse.auctions.service;

import java.util.stream.Collectors;
import com.force.pulse.auctions.model.PlayerField;
import com.force.pulse.auctions.model.ScreenLayout;
import com.force.pulse.auctions.dto.AuctionCategoryRequest;
import com.force.pulse.auctions.dto.AuctionPlayerRequest;
import com.force.pulse.auctions.dto.AuctionRequest;
import com.force.pulse.auctions.dto.AuctionResponse;
import com.force.pulse.auctions.dto.AuctionSummaryResponse;
import com.force.pulse.auctions.dto.AuctionTeamRequest;
import com.force.pulse.auctions.dto.ImportedPlayersResponse;
import com.force.pulse.auctions.exception.AuctionNotFoundException;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.model.AuctionCategory;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.auctions.model.LiveStatus;
import com.force.pulse.auctions.model.PlayerStatus;
import com.force.pulse.auctions.repository.AuctionCategoryRepo;
import com.force.pulse.auctions.repository.AuctionPlayerRepo;
import com.force.pulse.auctions.repository.AuctionRepo;
import com.force.pulse.auctions.repository.AuctionTeamRepo;
import com.force.pulse.common.storage.FileStorageService;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.users.repository.UsersRepo;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/** Auctions and what goes into them: rules, teams, categories and players. */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuctionSetupService {

    private static final String IMAGE_DIR = "auction";
    private static final int MAX_TEAMS = 32;
    private static final int MAX_PLAYERS = 1000;

    private final AuctionAccess access;
    private final AuctionRepo auctionRepo;
    private final AuctionTeamRepo teamRepo;
    private final AuctionCategoryRepo categoryRepo;
    private final AuctionPlayerRepo playerRepo;
    private final UsersRepo usersRepo;
    private final TournamentRepo tournamentRepo;
    private final TournamentPermissionManager tournamentPermissions;
    private final FileStorageService fileService;
    private final OverlayHub overlayHub;

    // ---- auction

    @Transactional(readOnly = true)
    public List<AuctionSummaryResponse> list(Long userId) {
        return auctionRepo.listForOwner(userId);
    }

    @Transactional(readOnly = true)
    public AuctionResponse get(Long auctionId, Long userId) {
        return access.board(access.owned(auctionId, userId)).toResponse();
    }

    @Transactional
    public Long create(AuctionRequest request, Long userId) {
        Auction auction = new Auction();
        auction.setOwner(usersRepo.getReferenceById(userId));
        applyRules(auction, request);
        auction.setPlayerFields(PlayerField.usual(request.sport()));
        return auctionRepo.save(auction).getId();
    }

    @Transactional
    public void update(Long auctionId, AuctionRequest request, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        AuctionBoard board = access.board(auction);
        AuctionLiveService.checkNoRtm(auction);
        for (AuctionTeam team : board.teams()) {
            if (board.spent(team) > request.purse())
                throw new IllegalArgumentException(
                        team.getName() + " has already spent " + Money.format(board.spent(team)));
            if (board.squadSize(team) > request.maxPlayers())
                throw new IllegalArgumentException(
                        team.getName() + " already has " + board.squadSize(team) + " players");
            int rtmUsed = auction.getRtmCards() - board.rtmLeft(team);
            if (rtmUsed > request.rtmCards())
                throw new IllegalArgumentException(team.getName() + " has already used " + rtmUsed + " RTM");
        }
        boolean tooCheap = board.players().stream().anyMatch(player -> player.getBasePrice() < request.basePrice())
                || board.categories().stream().anyMatch(item -> item.getBasePrice() < request.basePrice());
        if (tooCheap)
            throw new IllegalArgumentException(
                    "Some players or categories have a base price below " + Money.format(request.basePrice()));
        applyRules(auction, request);
        access.changed(auction);
    }

    private void applyRules(Auction auction, AuctionRequest request) {
        if (request.maxPlayers() < request.minPlayers())
            throw new IllegalArgumentException("The largest squad can't be smaller than the smallest");
        if (request.minPlayers() * request.basePrice() > request.purse())
            throw new IllegalArgumentException("The purse is too small to buy " + request.minPlayers()
                    + " players at " + Money.format(request.basePrice()) + " each");
        List<BidStep> steps = request.bidSteps().stream().sorted(Comparator.comparingLong(BidStep::from)).toList();
        if (steps.getFirst().from() != 0)
            throw new IllegalArgumentException("The first bid step must start from 0");
        if (steps.stream().map(BidStep::from).distinct().count() != steps.size())
            throw new IllegalArgumentException("Two bid steps start from the same amount");

        auction.setName(request.name().trim());
        auction.setSport(request.sport());
        auction.setTournament(tournament(auction, request.tournamentId()));
        auction.setPurse(request.purse());
        auction.setMinPlayers(request.minPlayers());
        auction.setMaxPlayers(request.maxPlayers());
        auction.setBasePrice(request.basePrice());
        auction.setBidSteps(steps);
        auction.setRtmCards(request.rtmCards());
    }

    private Tournaments tournament(Auction auction, Long tournamentId) {
        if (tournamentId == null)
            return null;
        // Already linked: keep it, even if this user no longer manages it.
        if (auction.getTournament() != null && auction.getTournament().getId().equals(tournamentId))
            return auction.getTournament();
        return tournamentRepo.findById(tournamentId)
                .filter(item -> item.getTournamentStatus() != TournamentStatus.DELETED)
                .filter(item -> tournamentPermissions.hasPermission(item, TournamentPermission.EDIT))
                .orElseThrow(() -> new IllegalArgumentException("Choose a tournament you manage"));
    }

    /** Fields left out are removed, with their values. */
    @Transactional
    public void savePlayerFields(Long auctionId, List<PlayerField> requested, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        Set<String> known = keys(auction.getPlayerFields());
        Set<String> labels = new HashSet<>(PlayerFile.COLUMNS.stream().map(String::toLowerCase).toList());
        List<PlayerField> fields = new ArrayList<>();
        for (PlayerField field : requested) {
            String label = field.label().trim();
            if (!labels.add(label.toLowerCase()))
                throw new IllegalArgumentException("There is already a field called " + label);
            // known.remove also stops two fields from sharing a key.
            String key = field.key() != null && known.remove(field.key()) ? field.key()
                    : UUID.randomUUID().toString().replace("-", "").substring(0, 12);
            fields.add(new PlayerField(key, label, field.onHost(), field.onLive()));
        }
        auction.setPlayerFields(fields);
        for (AuctionPlayer player : playerRepo.findByAuction_IdOrderById(auctionId))
            player.setDetails(knownDetails(auction, player.getDetails()));
        access.changed(auction);
    }

    private static Set<String> keys(List<PlayerField> fields) {
        return fields.stream().map(PlayerField::key).collect(Collectors.toCollection(HashSet::new));
    }

    /** Without empty values, and values for fields the auction doesn't have. */
    private static Map<String, String> knownDetails(Auction auction, Map<String, String> details) {
        Map<String, String> kept = new HashMap<>();
        Set<String> keys = keys(auction.getPlayerFields());
        if (details != null)
            details.forEach((key, value) -> {
                if (keys.contains(key) && textOrNull(value) != null)
                    kept.put(key, value.trim());
            });
        return kept;
    }

    @Transactional
    public void saveLayout(Long auctionId, ScreenLayout layout, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        auction.setLayout(layout);
        access.changed(auction);
    }

    @Transactional
    public void delete(Long auctionId, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        teamRepo.findByAuction_IdOrderById(auctionId).forEach(team -> deleteImage(team.getLogo()));
        playerRepo.findByAuction_IdOrderById(auctionId).forEach(player -> deleteImage(player.getPhoto()));
        // A sold player points at its team, so the players go first. The rest goes with the auction.
        auction.setCurrentPlayer(null);
        auction.setStatus(LiveStatus.IDLE);
        auctionRepo.flush();
        playerRepo.deleteAllInBatch(playerRepo.findByAuction_IdOrderById(auctionId));
        auctionRepo.deleteAllInBatch(List.of(auction));
        overlayHub.close(auctionId);
    }

    /** Gives the overlay a new address, so the old one stops working. */
    @Transactional
    public void resetOverlayLink(Long auctionId, Long userId) {
        access.lock(auctionId, userId).setOverlayToken(UUID.randomUUID().toString());
        overlayHub.close(auctionId);
    }

    // ---- teams

    @Transactional
    public void saveTeam(Long auctionId, Long teamId, AuctionTeamRequest request, MultipartFile logo, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        List<AuctionTeam> teams = teamRepo.findByAuction_IdOrderById(auctionId);
        String name = request.name().trim();
        for (AuctionTeam other : teams) {
            if (other.getId().equals(teamId))
                continue;
            if (other.getName().equalsIgnoreCase(name))
                throw new IllegalArgumentException("There is already a team called " + other.getName());
            if (other.getShortCode().equals(request.shortCode()))
                throw new IllegalArgumentException(other.getName() + " already uses the code " + other.getShortCode());
        }
        if (teamId == null && teams.size() >= MAX_TEAMS)
            throw new IllegalArgumentException("An auction can have up to " + MAX_TEAMS + " teams");
        AuctionTeam team = teamId == null ? new AuctionTeam() : team(auctionId, teamId);
        team.setAuction(auction);
        team.setName(name);
        team.setShortCode(request.shortCode());
        team.setLogo(replaceImage(team.getLogo(), logo));
        teamRepo.save(team);
        access.changed(auction);
    }

    @Transactional
    public void deleteTeam(Long auctionId, Long teamId, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        AuctionTeam team = team(auctionId, teamId);
        AuctionLiveService.checkNoRtm(auction);
        AuctionBoard board = access.board(auction);
        if (board.squadSize(team) > 0)
            throw new IllegalArgumentException(team.getName() + " has bought players. Return them to the queue first.");
        if (board.bids().stream().anyMatch(bid -> bid.getTeam().getId().equals(teamId)))
            throw new IllegalArgumentException(team.getName() + " has bid on the current player");
        board.players().stream()
                .filter(player -> player.getPreviousTeam() != null && player.getPreviousTeam().getId().equals(teamId))
                .forEach(player -> player.setPreviousTeam(null));
        deleteImage(team.getLogo());
        teamRepo.delete(team);
        teamRepo.flush();
        access.changed(auction);
    }

    private AuctionTeam team(Long auctionId, Long teamId) {
        return teamRepo.findByIdAndAuction_Id(teamId, auctionId)
                .orElseThrow(() -> new AuctionNotFoundException("This team isn't in the auction any more"));
    }

    // ---- categories

    @Transactional
    public void saveCategory(Long auctionId, Long categoryId, AuctionCategoryRequest request, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        String name = request.name().trim();
        boolean taken = categoryRepo.findByAuction_IdOrderById(auctionId).stream()
                .anyMatch(item -> !item.getId().equals(categoryId) && item.getName().equalsIgnoreCase(name));
        if (taken)
            throw new IllegalArgumentException("There is already a category called " + name);
        checkPrice(auction, request.basePrice());
        AuctionCategory category = categoryId == null ? new AuctionCategory() : category(auctionId, categoryId);
        category.setAuction(auction);
        category.setName(name);
        category.setBasePrice(request.basePrice());
        categoryRepo.save(category);
    }

    /** Its players stay in the auction, without a category. */
    @Transactional
    public void deleteCategory(Long auctionId, Long categoryId, Long userId) {
        access.lock(auctionId, userId);
        categoryRepo.delete(category(auctionId, categoryId));
    }

    private AuctionCategory category(Long auctionId, Long categoryId) {
        return categoryRepo.findByIdAndAuction_Id(categoryId, auctionId)
                .orElseThrow(() -> new AuctionNotFoundException("This category isn't in the auction any more"));
    }

    // ---- players

    @Transactional
    public void savePlayer(Long auctionId, Long playerId, AuctionPlayerRequest request, MultipartFile photo,
            Long userId) {
        Auction auction = access.lock(auctionId, userId);
        if (playerId == null && playerRepo.findByAuction_IdOrderById(auctionId).size() >= MAX_PLAYERS)
            throw new IllegalArgumentException("An auction can have up to " + MAX_PLAYERS + " players");
        AuctionPlayer player = playerId == null ? new AuctionPlayer() : access.player(auction, playerId);
        AuctionCategory category = request.categoryId() == null ? null : category(auctionId, request.categoryId());
        long price = basePrice(auction, category, request.basePrice());
        if (playerId != null && player.getBasePrice() != price && auction.isCurrent(player))
            throw new IllegalArgumentException("You can't change the base price while the player is on the block");
        if (playerId != null && auction.isCurrent(player))
            AuctionLiveService.checkNoRtm(auction);
        player.setAuction(auction);
        player.setName(request.name().trim());
        player.setCategory(category);
        player.setRole(textOrNull(request.role()));
        player.setBasePrice(price);
        player.setPreviousTeam(request.previousTeamId() == null ? null : team(auctionId, request.previousTeamId()));
        player.setDetails(knownDetails(auction, request.details()));
        player.setPhoto(replaceImage(player.getPhoto(), photo));
        playerRepo.save(player);
        access.changed(auction);
    }

    @Transactional
    public void deletePlayer(Long auctionId, Long playerId, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        AuctionPlayer player = access.player(auction, playerId);
        if (player.getStatus() == PlayerStatus.SOLD)
            throw new IllegalArgumentException(player.getName() + " is sold. Return them to the queue first.");
        if (auction.isCurrent(player)) {
            if (auction.getStatus() == LiveStatus.BIDDING)
                throw new IllegalArgumentException(player.getName() + " is on the block now");
            auction.setCurrentPlayer(null);
            auction.setStatus(LiveStatus.IDLE);
            auctionRepo.flush();
        }
        deleteImage(player.getPhoto());
        playerRepo.delete(player);
        playerRepo.flush();
        access.changed(auction);
    }

    /** Adds every player in the file, or none if any row has a mistake. New category names are created. */
    @Transactional
    public ImportedPlayersResponse importPlayers(Long auctionId, MultipartFile file, Long userId) {
        Auction auction = access.lock(auctionId, userId);
        List<PlayerFile.Row> rows = PlayerFile.read(file, auction.getPlayerFields());
        List<AuctionPlayer> existing = playerRepo.findByAuction_IdOrderById(auctionId);
        if (existing.size() + rows.size() > MAX_PLAYERS)
            throw new IllegalArgumentException("An auction can have up to " + MAX_PLAYERS + " players");

        Map<String, AuctionCategory> categories = new HashMap<>();
        categoryRepo.findByAuction_IdOrderById(auctionId)
                .forEach(item -> categories.put(item.getName().toLowerCase(), item));
        Set<String> seen = new HashSet<>();
        existing.forEach(item -> seen.add(key(item.getName(), item.getRole())));

        Map<String, AuctionTeam> teams = new HashMap<>();
        for (AuctionTeam team : teamRepo.findByAuction_IdOrderById(auctionId)) {
            teams.put(team.getShortCode().toLowerCase(), team);
            teams.put(team.getName().toLowerCase(), team);
        }

        List<String> mistakes = new ArrayList<>();
        List<AuctionPlayer> players = new ArrayList<>();
        for (PlayerFile.Row row : rows) {
            String mistake = row.mistake();
            if (mistake == null && row.basePrice() != null && row.basePrice() < auction.getBasePrice())
                mistake = "the base price is below " + Money.format(auction.getBasePrice());
            if (mistake == null && row.previousTeam() != null && !teams.containsKey(row.previousTeam().toLowerCase()))
                mistake = "no team is called " + row.previousTeam();
            if (mistake == null && !seen.add(key(row.name(), row.role())))
                mistake = row.name() + " is already in the list";
            if (mistake != null) {
                mistakes.add("row " + row.number() + ": " + mistake);
                continue;
            }
            AuctionCategory category = row.category() == null ? null
                    : categories.computeIfAbsent(row.category().toLowerCase(), key -> {
                        AuctionCategory created = new AuctionCategory();
                        created.setAuction(auction);
                        created.setName(row.category());
                        created.setBasePrice(auction.getBasePrice());
                        return created;
                    });
            AuctionPlayer player = new AuctionPlayer();
            player.setAuction(auction);
            player.setName(row.name());
            player.setRole(row.role());
            player.setCategory(category);
            player.setBasePrice(basePrice(auction, category, row.basePrice()));
            player.setPreviousTeam(row.previousTeam() == null ? null : teams.get(row.previousTeam().toLowerCase()));
            player.setDetails(row.details());
            players.add(player);
        }
        if (!mistakes.isEmpty()) {
            String more = mistakes.size() > 5 ? "; and " + (mistakes.size() - 5) + " more" : "";
            throw new IllegalArgumentException("Nothing was added. Fix the file and try again: "
                    + String.join("; ", mistakes.subList(0, Math.min(5, mistakes.size()))) + more);
        }
        categoryRepo.saveAll(categories.values());
        playerRepo.saveAll(players);
        return new ImportedPlayersResponse(players.size());
    }

    private static String key(String name, String role) {
        return name.toLowerCase() + "|" + (role == null ? "" : role.toLowerCase());
    }

    private static long basePrice(Auction auction, AuctionCategory category, Long requested) {
        long price = requested != null ? requested
                : category != null ? category.getBasePrice() : auction.getBasePrice();
        checkPrice(auction, price);
        return price;
    }

    private static void checkPrice(Auction auction, long price) {
        if (price < auction.getBasePrice())
            throw new IllegalArgumentException(
                    "The base price can't be below the auction's lowest, " + Money.format(auction.getBasePrice()));
        if (price > auction.getPurse())
            throw new IllegalArgumentException(
                    "The base price can't be more than a team's purse, " + Money.format(auction.getPurse()));
    }

    // ---- images

    private static String textOrNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    /** Keeps the current image when no new one was sent. */
    private String replaceImage(String current, MultipartFile image) {
        if (image == null || image.isEmpty())
            return current;
        if (!Set.of("image/png", "image/jpeg", "image/webp").contains(String.valueOf(image.getContentType())))
            throw new IllegalArgumentException("Choose a PNG, JPG or WebP image");
        try {
            String stored = fileService.store(image, IMAGE_DIR);
            deleteImage(current);
            return stored;
        } catch (IOException e) {
            log.error("Failed to store an auction image", e);
            throw new IllegalArgumentException("Can't save the image right now");
        }
    }

    private void deleteImage(String path) {
        try {
            fileService.delete(path);
        } catch (IOException | SecurityException e) {
            log.warn("Could not delete auction image {}", path, e);
        }
    }
}
