package com.force.pulse.tournaments.service;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.matches.model.MatchStatus;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.dto.organizer.CreateNewTournamentRequest;
import com.force.pulse.tournaments.dto.organizer.CreatedTournamentResponse;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.dto.sport.SportSpecificDetails;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.TournamentMetaDetail;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.tournaments.validator.TournamentSportValidator;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.exception.FailToCreateTournamentException;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.tournaments.mapper.TournamentMapper;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.model.Users;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.users.repository.UsersRepo;
import com.force.pulse.common.constants.MediaPaths;
import com.force.pulse.common.storage.FileStorageService;
import com.force.pulse.tournamentAccess.service.TournamentAccessCommandService;
import com.github.slugify.Slugify;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrganizeTournamentCommandService {

    private final MediaPaths mediaPaths;
    private final Slugify slugify;
    private final TournamentRepo tournamentRepo;
    private final TournamentMapper tournamentMapper;
    private final TournamentAccessCommandService accessControlService;
    private final TournamentPermissionManager permissionManager;
    private final FileStorageService fileService;
    private final UsersRepo usersRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final MatchRepo matchRepo;
    private final TournamentSportValidator sportValidator;
    private final ObjectMapper objectMapper;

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
    public ResponseEntity<CreatedTournamentResponse> createTournament(CreateNewTournamentRequest request, Long userId,
            MultipartFile bannerImage, MultipartFile logoImage) {
        checkSportRules(request.getSportDetail());
        try {
            Users user = usersRepo.findById(userId).orElseThrow(() -> new UserNotFoundException("No Such User Exits "));
            String path = fileService.store(bannerImage, mediaPaths.tournamentBannerPath());
            String logoPath = logoImage == null || logoImage.isEmpty() ? null
                    : fileService.store(logoImage, mediaPaths.tournamentBannerPath());
            // A slug typed by the organizer is cleaned up too, because it is used in URLs
            boolean hasCustomSlug = request.getSlug() != null && !request.getSlug().isBlank();
            String slug = slugify.slugify(hasCustomSlug ? request.getSlug() : request.getName());

            Tournaments tournament = tournamentMapper.toEntity(request, user, path, logoPath);
            tournamentMapper.updateSportDetails(request.getSportDetail(), tournament);
            tournament.setMetaDetail(new TournamentMetaDetail(request.getFacilities()));
            tournament = saveWithUniqueSlug(tournament, slug);
            accessControlService.createAccessControlForTournament(tournament, user);

            return ResponseEntity.status(201).body(new CreatedTournamentResponse(tournament.getId()));
        } catch (IOException e) {
            log.error("Failed to store tournament images", e);
            throw new FailToCreateTournamentException("Can't create the tournament unable to save its images");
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
    public ResponseEntity<Void> updateTournamentLogo(String slug, MultipartFile logoImage) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        if (!permissionManager.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("You don't have permission to edit this tournament");

        String previousLogo = tournament.getLogo();
        try {
            tournament.setLogo(fileService.store(logoImage, mediaPaths.tournamentBannerPath()));
        } catch (IOException e) {
            log.error("Failed to store the logo for tournament {}", slug, e);
            throw new IllegalArgumentException("Can't upload the logo right now");
        }
        try {
            fileService.delete(previousLogo);
        } catch (IOException | SecurityException e) {
            log.warn("Could not delete old logo {} for tournament {}", previousLogo, slug, e);
        }
        return ResponseEntity.noContent().build();
    }

    // The slug only changes when the name changes. The response has the current
    // slug, which the client must use for its next requests.
    @Transactional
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
    public ResponseEntity<TournamentSportDetails> updateSportDetails(String slug, TournamentSportDetails request) {
        checkSportRules(request);
        // Locked, so no team can register between counting the teams and saving the new limit.
        Tournaments tournament = tournamentRepo.findBySlugForUpdate(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        checkCanEdit(tournament);
        if (tournament.isFinished())
            throw new IllegalArgumentException("This tournament has finished, so its rules can't be changed");

        long registered = tournamentTeamRepo.countByTournament_Id(tournament.getId());
        if (registered > 0 && request.sport() != tournament.getSport())
            throw new TournamentRulesViolationException("Teams have already registered, so the sport can't be changed");
        if (request.totalTeams() < registered)
            throw new TournamentRulesViolationException("This tournament already has " + registered
                    + " teams, so the limit can't be " + request.totalTeams());
        tournamentMapper.updateSportDetails(request, tournament);
        return ResponseEntity.ok(tournamentMapper.toSportDetails(tournament));
    }

    @Transactional
    public ResponseEntity<Void> updateFacilities(String slug, List<Facility> facilities) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));
        checkCanEdit(tournament);
        tournament.setMetaDetail(new TournamentMetaDetail(facilities));
        return ResponseEntity.noContent().build();
    }

    private void checkCanEdit(Tournaments tournament) {
        if (!permissionManager.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("You don't have permission to edit this tournament");
    }

    private void checkSportRules(TournamentSportDetails details) {
        SportSpecificDetails specific;
        try {
            specific = objectMapper.convertValue(details.additionalDetails(), SportSpecificDetails.class);
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Invalid sport details: " + e.getOriginalMessage());
        }
        sportValidator.validateSportMatch(details.sport(), specific);
    }

    /** Everyone sees DRAFT as upcoming, LIVE as live and COMPLETED as past. COMPLETED also freezes its teams. */
    @Transactional
    public ResponseEntity<Void> updateTournamentStatus(String slug, TournamentStatus status) {
        tournamentRepo.save(changeStatus(slug, status));
        return ResponseEntity.noContent().build();
    }

    private Tournaments changeStatus(String slug, TournamentStatus status) {
        Tournaments tournament = tournamentRepo.findBySlugForUpdate(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        if (!permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN)) {
            throw new AccessDeniedException("Only a tournament admin can change the status of this tournament");
        }
        TournamentStatus current = tournament.getTournamentStatus();
        if (status == TournamentStatus.DELETED || current == TournamentStatus.DELETED) {
            throw new IllegalArgumentException("Use delete to remove a tournament. A deleted one can't be changed.");
        }
        if (current == TournamentStatus.COMPLETED && status != current) {
            throw new IllegalArgumentException("This tournament has finished, so it can't be changed");
        }
        if (status == TournamentStatus.COMPLETED && current == TournamentStatus.DRAFT) {
            throw new IllegalArgumentException("Make the tournament live before finishing it");
        }
        if (current == TournamentStatus.LIVE && status != current
                && matchRepo.existsByTournament_IdAndStatus(tournament.getId(), MatchStatus.LIVE)) {
            throw new IllegalArgumentException("A match is still being played. Finish or cancel it first");
        }
        tournament.setTournamentStatus(status);
        return tournament;
    }

    @Transactional
    public ResponseEntity<Void> deleteTournament(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        if (!permissionManager.hasPermission(tournament, TournamentPermission.TOURNAMENT_ADMIN)) {
            throw new AccessDeniedException("Only a tournament admin can delete this tournament");
        }
        if (tournament.getTournamentStatus() != TournamentStatus.DELETED) {
            tournament.setTournamentStatus(TournamentStatus.DELETED);
            // Slugs are unique, so free this one for a new tournament with the same name.
            tournament.setSlug("deleted-" + tournament.getId());
            tournamentRepo.save(tournament);
        }
        return ResponseEntity.noContent().build();
    }
}
