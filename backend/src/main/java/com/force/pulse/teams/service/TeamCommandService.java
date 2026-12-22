package com.force.pulse.teams.service;

import java.io.IOException;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.dto.TeamSlugResponse;
import com.force.pulse.teams.exception.TeamAlreadyExistsException;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.teams.mapper.TeamMapper;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.auth.security.CustomUserDetails;
import com.force.pulse.users.model.Users;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.users.repository.UsersRepo;
import com.force.pulse.common.constants.MediaPaths;
import com.force.pulse.common.storage.FileStorageService;
import com.github.slugify.Slugify;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamCommandService {

    private final MediaPaths mediaPaths;
    private final UsersRepo usersRepo;
    private final TeamMapper teamMapper;
    private final FileStorageService fileService;
    private final TeamsRepo teamsRepo;
    private final TeamMembersRepo teamMembersRepo;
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

    /** Home ground and bio are optional, but their columns are NOT NULL. */
    private static String textOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    @Transactional
    public ResponseEntity<TeamSlugResponse> createNewTeam(CreateNewTeamRequest teamRequest, MultipartFile teamBanner) {
        boolean teamNameTaken = teamsRepo.existsByName(teamRequest.getName());
        if (teamNameTaken)
            throw new TeamAlreadyExistsException("Team name is already taken ");
        CustomUserDetails authentication = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        Users user = usersRepo.findById(authentication.getUserId())
                .orElseThrow(() -> new UserNotFoundException("User Not Found for team Admin "));
        Teams team = teamMapper.toEntity(teamRequest, user);
        team.setAddress(textOrEmpty(teamRequest.getAddress()));
        team.setTeamBio(textOrEmpty(teamRequest.getTeamBio()));

        if (teamBanner != null && !teamBanner.isEmpty()) {
            try {
                String imageBanner = fileService.store(teamBanner, mediaPaths.teamBannerPath());
                team.setBanner(imageBanner);
            } catch (IOException e) {
                throw new RuntimeException("Team Banner Can't be save at this moment");
            }
        }

        Teams savedTeam = saveWithUniqueSlug(team, teamRequest.getName());
        // The admin is also a member, so the team shows up in their GET /teams list.
        teamMembersRepo.save(new TeamMembers(null, user, savedTeam, null));
        return ResponseEntity.status(201).body(new TeamSlugResponse(savedTeam.getSlug()));
    }

    @Transactional
    public ResponseEntity<TeamSlugResponse> updateTeamName(Long teamId, CreateNewTeamRequest updateRequest) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");

        // Only check uniqueness when the name actually changes, otherwise saving
        // the same name back would be rejected as "already taken".
        boolean nameChanged = !team.getName().equals(updateRequest.getName());
        if (nameChanged && teamsRepo.existsByName(updateRequest.getName()))
            throw new TeamAlreadyExistsException("Team name is already taken Can't rename it");

        // Roles and tournament entries belong to the sport, so it can be set once but not changed.
        if (team.getSport() != null && team.getSport() != updateRequest.getSport())
            throw new IllegalArgumentException("A team's sport can't be changed. Create another team instead.");
        team.setSport(updateRequest.getSport());
        team.setName(updateRequest.getName());
        team.setTeamBio(textOrEmpty(updateRequest.getTeamBio()));
        team.setAddress(textOrEmpty(updateRequest.getAddress()));
        Teams savedTeam = saveWithUniqueSlug(team, updateRequest.getName());
        return ResponseEntity.ok(new TeamSlugResponse(savedTeam.getSlug()));

    }

    @Transactional
    public ResponseEntity<Void> updateTeamBanner(Long teamId, MultipartFile teamBanner) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");
        try {
            String previousImage = team.getBanner();
            String newBannerUrl = fileService.store(teamBanner, mediaPaths.teamBannerPath());
            team.setBanner(newBannerUrl);
            if (previousImage != null && !previousImage.isBlank())
                fileService.delete(previousImage);
            teamsRepo.save(team);
        } catch (Exception e) {
            throw new RuntimeException("Can't update the Team banner Image");
        }
        return ResponseEntity.ok().build();
    }

    @Transactional
    public ResponseEntity<Void> deleteTeam(Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");
        try{
            if(team.getBanner() != null){
                fileService.delete(team.getBanner());
            }
            teamsRepo.deleteById(teamId);
        }catch (IOException e){
            throw new RuntimeException("Unable to delete the team ");
        }
        return ResponseEntity.ok().build();
    }
}
