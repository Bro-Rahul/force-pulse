package com.force.pulse.teams.service;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.teams.mapper.TeamMapper;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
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
    private final TeamBanners teamBanners;
    private final TournamentTeamRepo tournamentTeamRepo;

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

    /** Home ground and bio are optional. Left out, they are saved as empty text. */
    private static String textOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    @Transactional
    public Teams createNewTeam(CreateNewTeamRequest teamRequest, MultipartFile teamBanner) {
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
        return savedTeam;
    }

    @Transactional
    public Teams updateTeamName(Long teamId, CreateNewTeamRequest updateRequest) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        if (!teamPermissions.hasPermission(team))
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");

        // Roles and tournament entries belong to the sport, so it can't be changed.
        if (team.getSport() != updateRequest.getSport())
            throw new IllegalArgumentException("A team's sport can't be changed. Create another team instead.");
        team.setName(updateRequest.getName());
        team.setTeamBio(textOrEmpty(updateRequest.getTeamBio()));
        team.setAddress(textOrEmpty(updateRequest.getAddress()));
        return saveWithUniqueSlug(team, updateRequest.getName());

    }

    @Transactional
    public Teams updateTeamBanner(Long teamId, MultipartFile teamBanner) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");
        try {
            String previousImage = team.getBanner();
            String newBannerUrl = fileService.store(teamBanner, mediaPaths.teamBannerPath());
            team.setBanner(newBannerUrl);
            teamsRepo.saveAndFlush(team);
            teamBanners.deleteIfUnused(previousImage);
            return team;
        } catch (Exception e) {
            throw new RuntimeException("Can't update the Team banner Image");
        }

    }

    @Transactional
    public void deleteTeam(Long teamId) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");
        // Entries in finished tournaments stay, as a record without a team.
        List<TournamentTeams> entries = tournamentTeamRepo
                .findByTeam_IdAndTournament_TournamentStatusNotOrderById(teamId, TournamentStatus.DELETED);
        String playing = entries.stream()
                .map(TournamentTeams::getTournament).filter(tournament -> !tournament.isFinished())
                .map(Tournaments::getName).collect(Collectors.joining(", "));
        if (!playing.isEmpty())
            throw new IllegalArgumentException("Withdraw the team from these tournaments first: " + playing);
        entries.forEach(entry -> entry.setTeam(null));
        teamsRepo.delete(team);
        teamsRepo.flush();
        teamBanners.deleteIfUnused(team.getBanner());
    }
}
