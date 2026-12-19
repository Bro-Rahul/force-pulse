package com.force.pulse.services.teams;

import java.io.IOException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.dto.teams.CreateNewTeamRequest;
import com.force.pulse.dto.teams.tournamentRegisteration.TeamRegisterationRequest;
import com.force.pulse.exceptions.teams.exceptions.TeamAlreadyExistsException;
import com.force.pulse.exceptions.teams.exceptions.TeamsNotFoundException;
import com.force.pulse.exceptions.user.userExceptions.UserNotFoundException;
import com.force.pulse.mappers.UsersMapper;
import com.force.pulse.models.teams.Teams;
import com.force.pulse.models.users.CustomUserDetails;
import com.force.pulse.models.users.Users;
import com.force.pulse.permissions.TeamPermissions;
import com.force.pulse.repo.TeamsRepo;
import com.force.pulse.repo.UsersRepo;
import com.force.pulse.services.fileService.FileStorageService;
import com.force.pulse.services.teamAndPlayer.TeamAndPlayerCommandService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TeamCommandService {

    @Value("${media.team-banner}")
    private String teamBannerPath;

    private final UsersRepo usersRepo;
    private final UsersMapper usersMapper;
    private final FileStorageService fileService;
    private final TeamsRepo teamsRepo;
    private final TeamPermissions teamPermissions;
    private final TeamAndPlayerCommandService teamAndPlayerCommandService;

    private List<Users> prepareTeamUserList(TeamRegisterationRequest teamRequest) {

        List<String> userEmails = teamRequest.getPlayersList()
                .stream()
                .map(player -> player.getEmail())
                .toList();

        List<Users> availableUserProfiles = usersRepo.findByEmailIn(userEmails);

        Set<String> existingEmails = availableUserProfiles.stream()
                .map(Users::getEmail)
                .collect(Collectors.toSet());

        List<Users> newRegisterRequest = teamRequest.getPlayersList()
                .stream()
                .filter(player -> !existingEmails.contains(player.getEmail()))
                .map(usersMapper::toNewUser)
                .toList();

        List<Users> registerUser = usersRepo.saveAll(newRegisterRequest);

        availableUserProfiles.addAll(registerUser);
        return availableUserProfiles;
    }

    @Transactional
    public Teams getTeamForTournamentCategory(TeamRegisterationRequest teamRequest, MultipartFile teamBanner) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Users teamAdmin = usersRepo.findById(userDetails.getUserId()).orElseThrow(
                () -> new UserNotFoundException(
                        "User not found first authenticate first to create teams"));

        Teams newTeamRequest = new Teams();

        if (teamBanner != null && teamBanner.isEmpty()) {
            try {
                newTeamRequest.setBanner(fileService.store(teamBanner, "teamBanner"));
            } catch (IOException e) {
                throw new RuntimeException("Can't store the team banner at this moment!");
            }
        }

        List<Users> teamPlayersProfile = prepareTeamUserList(teamRequest);

        newTeamRequest.setName(teamRequest.getTeamName());
        newTeamRequest.setTeamAdmin(teamAdmin);
        Teams newTeam = teamsRepo.save(newTeamRequest);
        teamAndPlayerCommandService.addPlayerToTeams(newTeam, teamPlayersProfile);
        return newTeam;

    }

    @Transactional
    public ResponseEntity<Void> createNewTeam(CreateNewTeamRequest teamRequest, MultipartFile teamBanner) {
        boolean teamNameTaken = teamsRepo.existsByName(teamRequest.getTeamName());
        if (teamNameTaken)
            throw new TeamAlreadyExistsException("Team name is already taken ");
        Teams team = new Teams();
        CustomUserDetails authentication = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        Users user = usersRepo.findById(authentication.getUserId())
                .orElseThrow(() -> new UserNotFoundException("User Not Found for team Admin "));
        team.setName(teamRequest.getTeamName());
        team.setTeamAdmin(user);

        if (teamBanner != null && !teamBanner.isEmpty()) {
            try {
                String imageBanner = fileService.store(teamBanner, teamBannerPath);
                team.setBanner(imageBanner);
            } catch (IOException e) {
                throw new RuntimeException("Team Banner Can't be save at this moment");
            }
        }

        teamsRepo.save(team);
        return ResponseEntity.status(201).build();
    }

    @Transactional
    public ResponseEntity<Void> updateTeamName(Long teamId, CreateNewTeamRequest updateRequest) {
        Teams team = teamsRepo.findById(teamId).orElseThrow(() -> new TeamsNotFoundException("Team Not Found"));
        boolean hasPermission = teamPermissions.hasPermission(team);
        if (!hasPermission)
            throw new AccessDeniedException("Only Team admin can edit the team profiles ");

        boolean teamNameTaken = teamsRepo.existsByName(updateRequest.getTeamName());
        if (teamNameTaken)
            throw new TeamAlreadyExistsException("Team name is already taken Can't rename it");

        team.setName(updateRequest.getTeamName());
        teamsRepo.save(team);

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
