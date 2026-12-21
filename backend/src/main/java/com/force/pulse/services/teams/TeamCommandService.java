package com.force.pulse.services.teams;

import java.io.IOException;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.teams.CreateNewTeamRequest;
import com.force.pulse.exceptions.teams.exceptions.TeamAlreadyExistsException;
import com.force.pulse.exceptions.teams.exceptions.TeamsNotFoundException;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.mappers.TeamMapper;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.models.users.Users;
import com.force.pulse.permissions.TeamPermissions;
import com.force.pulse.repo.TeamsRepo;
import com.force.pulse.repo.UsersRepo;
import com.force.pulse.services.fileService.FileStorageService;
import com.github.slugify.Slugify;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamCommandService {

    @Value("${media.team-banner}")
    private String teamBannerPath;

    private final UsersRepo usersRepo;
    private final TeamMapper teamMapper;
    private final FileStorageService fileService;
    private final TeamsRepo teamsRepo;
    private final TeamPermissions teamPermissions;
    private final Slugify slugify;

    /**
     * Sets the team's slug from its name and saves the team. If another team
     * already has that slug, this team's id is added to keep it unique:
     * "team-a" is taken, so team 42 gets "team-a-42".
     * A new team has no id until it is saved, so it is first saved with a
     * temporary unique slug, then given the real one.
     */
    private Teams saveWithUniqueSlug(Teams team, String teamName) {
        String slug = slugify.slugify(teamName);
        if (slug.isBlank())
            slug = "team";

        boolean slugTaken = team.getId() == null
                ? teamsRepo.existsBySlug(slug)
                : teamsRepo.existsBySlugAndIdNot(slug, team.getId());

        if (!slugTaken) {
            team.setSlug(slug);
            return teamsRepo.save(team);
        }

        if (team.getId() == null) {
            team.setSlug(UUID.randomUUID().toString());
            team = teamsRepo.saveAndFlush(team);
        }
        team.setSlug(slug + "-" + team.getId());
        return teamsRepo.save(team);
    }

    @Transactional
    public ResponseEntity<Void> createNewTeam(CreateNewTeamRequest teamRequest, MultipartFile teamBanner) {
        boolean teamNameTaken = teamsRepo.existsByName(teamRequest.getName());
        if (teamNameTaken)
            throw new TeamAlreadyExistsException("Team name is already taken ");
        CustomUserDetails authentication = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        Users user = usersRepo.findById(authentication.getUserId())
                .orElseThrow(() -> new UserNotFoundException("User Not Found for team Admin "));
        Teams team = teamMapper.toEntity(teamRequest, user);

        if (teamBanner != null && !teamBanner.isEmpty()) {
            try {
                String imageBanner = fileService.store(teamBanner, teamBannerPath);
                team.setBanner(imageBanner);
            } catch (IOException e) {
                throw new RuntimeException("Team Banner Can't be save at this moment");
            }
        }

        saveWithUniqueSlug(team, teamRequest.getName());
        return ResponseEntity.status(201).build();
    }

    @Transactional
    public ResponseEntity<Void> updateTeamName(Long teamId, CreateNewTeamRequest updateRequest) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");

        boolean teamNameTaken = teamsRepo.existsByName(updateRequest.getName());
        if (teamNameTaken)
            throw new TeamAlreadyExistsException("Team name is already taken Can't rename it");

        team.setName(updateRequest.getName());
        saveWithUniqueSlug(team, updateRequest.getName());

        return ResponseEntity.ok().build();

    }

    @Transactional
    public ResponseEntity<Void> updateTeamBanner(Long teamId, MultipartFile teamBanner) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");
        try {
            String previousImage = team.getBanner();
            String newBannerUrl = fileService.store(teamBanner, teamBannerPath);
            team.setBanner(newBannerUrl);
            if (previousImage != null && !previousImage.isBlank())
                fileService.delete(previousImage);
            teamsRepo.save(team);
        } catch (Exception e) {
            throw new RuntimeException("Can't update the Team banner Image");
        }
        return ResponseEntity.ok().build();
    }
}
