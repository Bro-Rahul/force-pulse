package com.force.pulse.services.tournament;

import java.io.IOException;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.dto.tournaments.CreateNewTournamentRequest;
import com.force.pulse.dto.tournaments.TournamentBaseDetails;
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
import com.force.pulse.services.tournamentAccess.TournamentAccessControlCommandService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentCommandService {

    private final TournamentRepo tournamentRepo;
    private final ForceProvidedFacilitiesCommandService providedFacilitiesCommandService;
    private final TournamentMapper tournamentMapper;
    private final TournamentAccessControlCommandService accessControlService;
    private final TournamentPermissionManager permissionManager;
    private final FileStorageService fileService;
    private final UsersRepo usersRepo;

    @Transactional
    public ResponseEntity<Void> createTournament(CreateNewTournamentRequest request, Long userId,
            MultipartFile bannerImage) {
        try {
            Users user = usersRepo.findById(userId).orElseThrow(() -> new UserNotFoundException("No Such User Exits "));
            String path = fileService.store(bannerImage, "/uploads/tournament");
            Tournaments tournament = tournamentMapper.toEntity(request, user, path);
            tournamentRepo.save(tournament);
            providedFacilitiesCommandService.setTournamentFacilities(request.getFacilities(), tournament);
            accessControlService.createAccessControlForTournament(tournament, user);
            return ResponseEntity.status(201).build();
        } catch (IOException e) {
            throw new FailToCreateTournamentException("Can't create the tournament unable to save image banner");
        }
    }

    @Transactional
    public ResponseEntity<Void> updateTournamentBanner(Authentication authentication, Long tournamentId,
            MultipartFile bannerImage) {
        Tournaments tournaments = tournamentRepo.findById(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        boolean hasPermission = permissionManager.hasPermission(authentication, tournaments, TournamentPermission.EDIT);
        if (!hasPermission) {
            throw new AccessDeniedException("Permission denied");
        }
        String previousBannerUrl = tournaments.getBanner();
        try {
            fileService.delete(previousBannerUrl, "upload/tournament");
            fileService.store(bannerImage, "upload/tournament");
        } catch (IOException e) {
            throw new IllegalArgumentException("Can't upload the Banner Image for now !");
        }
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> updateTournamentBaseDetails(Authentication authentication, Long tournamentId,
            TournamentBaseDetails TournamentBaseDetails) {
        Tournaments tournaments = tournamentRepo.findById(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found "));

        boolean hasPermission = permissionManager.hasPermission(authentication, tournaments, TournamentPermission.EDIT);
        if (!hasPermission) {
            throw new AccessDeniedException("Permission denied");
        }
        tournamentMapper.updateTournamentBaseDetails(TournamentBaseDetails, tournaments);
        tournamentRepo.save(tournaments);

        return ResponseEntity.noContent().build();
    }
}
