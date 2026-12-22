package com.force.pulse.tournaments.service;

import java.io.IOException;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.dto.organizer.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlRequest;
import com.force.pulse.tournaments.exception.FailToCreateTournamentException;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.tournaments.mapper.TournamentMapper;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.users.repository.UsersRepo;
import com.force.pulse.facilities.ForceProvidedFacilitiesCommandService;
import com.force.pulse.common.constants.MediaPaths;
import com.force.pulse.common.storage.FileStorageService;
import com.force.pulse.tournamentAccess.service.TournamentAccessCommandService;
import com.github.slugify.Slugify;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrganizeTournamentCommandService {

    private final MediaPaths mediaPaths;
    private final Slugify slugify;
    private final TournamentRepo tournamentRepo;
    private final ForceProvidedFacilitiesCommandService providedFacilitiesCommandService;
    private final TournamentMapper tournamentMapper;
    private final TournamentAccessCommandService accessControlService;
    private final TournamentPermissionManager permissionManager;
    private final FileStorageService fileService;
    private final UsersRepo usersRepo;

    /**
     * Sets the slug and saves the tournament. If another tournament already has
     * that slug, this tournament's id is added to keep it unique:
     * "summer-cup" is taken, so tournament 42 gets "summer-cup-42".
     * A new tournament has no id until it is saved, so it is first saved with a
     * temporary unique slug, then given the real one.
     */
    private Tournaments saveWithUniqueSlug(Tournaments tournament, String slug) {
        if (slug.isBlank())
            slug = "tournament";

        boolean slugTaken = tournament.getId() == null
                ? tournamentRepo.existsBySlug(slug)
                : tournamentRepo.existsBySlugAndIdNot(slug, tournament.getId());

        if (!slugTaken) {
            tournament.setSlug(slug);
            return tournamentRepo.save(tournament);
        }

        if (tournament.getId() == null) {
            tournament.setSlug(UUID.randomUUID().toString());
            tournament = tournamentRepo.saveAndFlush(tournament);
        }
        tournament.setSlug(slug + "-" + tournament.getId());
        return tournamentRepo.save(tournament);
    }

    @Transactional
    public ResponseEntity<Void> createTournament(CreateNewTournamentRequest request, Long userId,
            MultipartFile bannerImage) {
        try {
            Users user = usersRepo.findById(userId).orElseThrow(() -> new UserNotFoundException("No Such User Exits "));
            String path = fileService.store(bannerImage, mediaPaths.tournamentBannerPath());
            // A slug typed by the organizer is cleaned up too, because it is used in URLs
            boolean hasCustomSlug = request.getSlug() != null && !request.getSlug().isBlank();
            String slug = slugify.slugify(hasCustomSlug ? request.getSlug() : request.getName());

            Tournaments tournament = saveWithUniqueSlug(
                    tournamentMapper.toEntity(request, user, path), slug);
            providedFacilitiesCommandService.setTournamentFacilities(request.getFacilities(), tournament);
            accessControlService.createAccessControlForTournament(tournament, user);

            return ResponseEntity.status(201).build();
        } catch (IOException e) {
            log.error("Failed to store tournament banner", e);
            throw new FailToCreateTournamentException("Can't create the tournament unable to save image banner");
        }
    }

    @Transactional
    public ResponseEntity<Void> updateTournamentBanner(String slug,
            MultipartFile bannerImage) {
        Tournaments tournaments = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        boolean hasPermission = permissionManager.hasPermission(tournaments, TournamentPermission.EDIT);
        if (!hasPermission) {
            throw new AccessDeniedException("You don't Permission to edit this tournament");
        }
        String previousBannerUrl = tournaments.getBanner();
        try {
            String newBannerPath = fileService.store(bannerImage, mediaPaths.tournamentBannerPath());
            tournaments.setBanner(newBannerPath);
            tournamentRepo.save(tournaments);
        } catch (IOException e) {
            log.error("Failed to store tournament banner for tournament {}", slug, e);
            throw new IllegalArgumentException("Can't upload the Banner Image for now !");
        }
        try {
            fileService.delete(previousBannerUrl);
        } catch (IOException | SecurityException e) {
            log.warn("Could not delete old banner {} for tournament {}", previousBannerUrl, slug, e);
        }
        return ResponseEntity.noContent().build();
    }

    @Transactional
    // The slug only changes when the name changes. The response has the current
    // slug, which the client must use for its next requests.
    public ResponseEntity<TournamentBaseDetails> updateTournamentBaseDetails(String slug,
            TournamentBaseDetails tournamentBaseDetails) {
        Tournaments tournaments = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        boolean hasPermission = permissionManager.hasPermission(tournaments, TournamentPermission.EDIT);
        if (!hasPermission) {
            throw new AccessDeniedException("You don't Permission to edit this tournament");
        }
        boolean nameChanged = !tournaments.getName().equals(tournamentBaseDetails.name());
        tournamentMapper.updateTournamentBaseDetails(tournamentBaseDetails, tournaments);
        tournaments = nameChanged
                ? saveWithUniqueSlug(tournaments, slugify.slugify(tournamentBaseDetails.name()))
                : tournamentRepo.save(tournaments);

        return ResponseEntity.ok(tournamentRepo.findTournamentBaseDetailBySlug(tournaments.getSlug())
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found ")));
    }

    @Transactional
    public ResponseEntity<Void> updatePublicControl(String slug, TournamentPublicControlRequest request) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        boolean hasPermission = permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN);
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny only Tournament Admin can edit this");
        tournament.setTournamentStatus(request.getStatus());
        tournament.setAcceptRegistrations(request.isAcceptRegistrations());
        tournamentRepo.save(tournament);
        return ResponseEntity.ok().build();

    }

}
