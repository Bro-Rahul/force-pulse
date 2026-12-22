package com.force.pulse.auctions.controller;

import com.force.pulse.auctions.dto.PlayerFieldsRequest;
import com.force.pulse.auctions.model.ScreenLayout;
import com.force.pulse.auctions.dto.AuctionCategoryRequest;
import com.force.pulse.auctions.dto.AuctionCommandRequest;
import com.force.pulse.auctions.dto.AuctionPlayerRequest;
import com.force.pulse.auctions.dto.AuctionRequest;
import com.force.pulse.auctions.dto.AuctionResponse;
import com.force.pulse.auctions.dto.AuctionSummaryResponse;
import com.force.pulse.auctions.dto.AuctionTeamRequest;
import com.force.pulse.auctions.dto.ImportedPlayersResponse;
import com.force.pulse.auctions.service.AuctionLiveService;
import com.force.pulse.auctions.service.AuctionSetupService;
import com.force.pulse.auctions.service.AuctionWorkbookService;
import com.force.pulse.auth.security.CustomUserDetails;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Everything an auction's owner can do. The services check that the caller owns the auction. */
@RestController
@RequestMapping("/auctions")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class AuctionController {

    private static final String XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    private final AuctionSetupService setup;
    private final AuctionLiveService live;
    private final AuctionWorkbookService workbooks;

    @GetMapping
    public List<AuctionSummaryResponse> list(@AuthenticationPrincipal CustomUserDetails user) {
        return setup.list(user.getUserId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Long> create(@Valid @RequestBody AuctionRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        return Map.of("id", setup.create(request, user.getUserId()));
    }

    @GetMapping("/{auctionId}")
    public AuctionResponse get(@PathVariable Long auctionId, @AuthenticationPrincipal CustomUserDetails user) {
        return setup.get(auctionId, user.getUserId());
    }

    @PutMapping("/{auctionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void update(@PathVariable Long auctionId, @Valid @RequestBody AuctionRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.update(auctionId, request, user.getUserId());
    }

    @DeleteMapping("/{auctionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long auctionId, @AuthenticationPrincipal CustomUserDetails user) {
        setup.delete(auctionId, user.getUserId());
    }

    @PutMapping("/{auctionId}/player-fields")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void savePlayerFields(@PathVariable Long auctionId, @Valid @RequestBody PlayerFieldsRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.savePlayerFields(auctionId, request.fields(), user.getUserId());
    }

    @PutMapping("/{auctionId}/layout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveLayout(@PathVariable Long auctionId, @Valid @RequestBody ScreenLayout layout,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.saveLayout(auctionId, layout, user.getUserId());
    }

    /** One click on the control screen; returns the auction as it is afterwards. */
    @PostMapping("/{auctionId}/commands")
    public AuctionResponse command(@PathVariable Long auctionId, @Valid @RequestBody AuctionCommandRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        return live.run(auctionId, user.getUserId(), request);
    }

    @PostMapping("/{auctionId}/overlay-link/reset")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetOverlayLink(@PathVariable Long auctionId, @AuthenticationPrincipal CustomUserDetails user) {
        setup.resetOverlayLink(auctionId, user.getUserId());
    }

    @PostMapping("/{auctionId}/teams")
    @ResponseStatus(HttpStatus.CREATED)
    public void addTeam(@PathVariable Long auctionId, @Valid @RequestPart("details") AuctionTeamRequest request,
            @RequestPart(name = "logo", required = false) MultipartFile logo,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.saveTeam(auctionId, null, request, logo, user.getUserId());
    }

    @PutMapping("/{auctionId}/teams/{teamId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateTeam(@PathVariable Long auctionId, @PathVariable Long teamId,
            @Valid @RequestPart("details") AuctionTeamRequest request,
            @RequestPart(name = "logo", required = false) MultipartFile logo,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.saveTeam(auctionId, teamId, request, logo, user.getUserId());
    }

    @DeleteMapping("/{auctionId}/teams/{teamId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTeam(@PathVariable Long auctionId, @PathVariable Long teamId,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.deleteTeam(auctionId, teamId, user.getUserId());
    }

    @PostMapping("/{auctionId}/players")
    @ResponseStatus(HttpStatus.CREATED)
    public void addPlayer(@PathVariable Long auctionId, @Valid @RequestPart("details") AuctionPlayerRequest request,
            @RequestPart(name = "photo", required = false) MultipartFile photo,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.savePlayer(auctionId, null, request, photo, user.getUserId());
    }

    @PutMapping("/{auctionId}/players/{playerId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updatePlayer(@PathVariable Long auctionId, @PathVariable Long playerId,
            @Valid @RequestPart("details") AuctionPlayerRequest request,
            @RequestPart(name = "photo", required = false) MultipartFile photo,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.savePlayer(auctionId, playerId, request, photo, user.getUserId());
    }

    @DeleteMapping("/{auctionId}/players/{playerId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlayer(@PathVariable Long auctionId, @PathVariable Long playerId,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.deletePlayer(auctionId, playerId, user.getUserId());
    }

    @PostMapping("/{auctionId}/players/import")
    public ImportedPlayersResponse importPlayers(@PathVariable Long auctionId, @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal CustomUserDetails user) {
        return setup.importPlayers(auctionId, file, user.getUserId());
    }

    @PostMapping("/{auctionId}/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public void addCategory(@PathVariable Long auctionId, @Valid @RequestBody AuctionCategoryRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.saveCategory(auctionId, null, request, user.getUserId());
    }

    @DeleteMapping("/{auctionId}/categories/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long auctionId, @PathVariable Long categoryId,
            @AuthenticationPrincipal CustomUserDetails user) {
        setup.deleteCategory(auctionId, categoryId, user.getUserId());
    }

    @GetMapping("/{auctionId}/results.xlsx")
    public ResponseEntity<byte[]> results(@PathVariable Long auctionId,
            @AuthenticationPrincipal CustomUserDetails user) {
        return excel(workbooks.results(auctionId, user.getUserId()));
    }

    @GetMapping("/{auctionId}/player-template.xlsx")
    public ResponseEntity<byte[]> playerTemplate(@PathVariable Long auctionId,
            @AuthenticationPrincipal CustomUserDetails user) {
        return excel(workbooks.playerTemplate(auctionId, user.getUserId()));
    }

    private static ResponseEntity<byte[]> excel(byte[] file) {
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_TYPE, XLSX).body(file);
    }
}
