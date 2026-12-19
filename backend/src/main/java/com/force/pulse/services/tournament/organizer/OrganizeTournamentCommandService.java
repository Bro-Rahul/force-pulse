package com.force.pulse.services.tournament.organizer;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.dto.tournaments.organize.CreateNewTournamentRequest;
import com.force.pulse.dto.tournaments.organize.TournamentBaseDetails;
import com.force.pulse.exceptions.tournament.tournamentExceptions.FailToCreateTournamentException;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.mappers.TournamentMapper;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.models.users.Users;
import com.force.pulse.permissions.TournamentPermissionManager;
import com.force.pulse.repo.TournamentRepo;
import com.force.pulse.repo.UsersRepo;
import com.force.pulse.services.facilities.ForceProvidedFacilitiesCommandService;
import com.force.pulse.services.fileService.FileStorageService;
import com.force.pulse.services.tournamentAccess.TournamentAccessCommandService;
import com.github.slugify.Slugify;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrganizeTournamentCommandService {

    @Value("${media.tournament-banner}")
    private String tournamentBannerDir;

    private final Slugify slugify;
    private final TournamentRepo tournamentRepo;
    private final ForceProvidedFacilitiesCommandService providedFacilitiesCommandService;
    private final TournamentMapper tournamentMapper;
    private final TournamentAccessCommandService accessControlService;
    private final TournamentPermissionManager permissionManager;
    private final FileStorageService fileService;
    private final UsersRepo usersRepo;

    @Transactional
    public ResponseEntity<Void> createTournament(CreateNewTournamentRequest request, Long userId,
            MultipartFile bannerImage) {
        try {
            Users user = usersRepo.findById(userId).orElseThrow(() -> new UserNotFoundException("No Such User Exits "));
            String path = fileService.store(bannerImage, tournamentBannerDir);
            if (request.getSlug() == null || request.getSlug().isBlank())
                request.setSlug(slugify.slugify(request.getName()));

            Tournaments tournament = tournamentRepo.save(tournamentMapper.toEntity(request, user, path));
            providedFacilitiesCommandService.setTournamentFacilities(request.getFacilities(), tournament);
            accessControlService.createAccessControlForTournament(tournament, user);

            return ResponseEntity.status(201).build();
        } catch (IOException e) {
            log.error("Failed to store tournament banner", e);
            throw new FailToCreateTournamentException("Can't create the tournament unable to save image banner");
        }
    }

    @Transactional
    public ResponseEntity<Void> updateTournamentBanner(Authentication authentication, Long tournamentId,
            MultipartFile bannerImage) {
        Tournaments tournaments = tournamentRepo.findById(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        boolean hasPermission = permissionManager.checkPermission(tournaments, TournamentPermission.EDIT);
        if (!hasPermission) {
            throw new AccessDeniedException("You don't Permission to edit this tournament");
        }
        String previousBannerUrl = tournaments.getBanner();
        try {
            String newBannerPath = fileService.store(bannerImage, tournamentBannerDir);
            tournaments.setBanner(newBannerPath);
            tournamentRepo.save(tournaments);
        } catch (IOException e) {
            log.error("Failed to store tournament banner for tournament {}", tournamentId, e);
            throw new IllegalArgumentException("Can't upload the Banner Image for now !");
        }
        try {
            fileService.delete(previousBannerUrl);
        } catch (IOException | SecurityException e) {
            log.warn("Could not delete old banner {} for tournament {}", previousBannerUrl, tournamentId, e);
        }
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> updateTournamentBaseDetails(Authentication authentication, Long tournamentId,
            TournamentBaseDetails tournamentBaseDetails) {
        Tournaments tournaments = tournamentRepo.findById(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        boolean hasPermission = permissionManager.checkPermission(tournaments, TournamentPermission.EDIT);
        if (!hasPermission) {
            throw new AccessDeniedException("You don't Permission to edit this tournament");
        }
        tournamentMapper.updateTournamentBaseDetails(tournamentBaseDetails, tournaments);
        tournaments.setSlug(slugify.slugify(tournamentBaseDetails.name()));
        tournamentRepo.save(tournaments);

        return ResponseEntity.noContent().build();
    }
}
