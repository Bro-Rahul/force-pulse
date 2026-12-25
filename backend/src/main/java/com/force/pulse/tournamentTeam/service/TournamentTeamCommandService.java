package com.force.pulse.tournamentTeam.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.force.pulse.common.constants.MediaPaths;
import com.force.pulse.common.storage.FileStorageService;
import com.force.pulse.common.validation.PhoneNumbers;
import com.force.pulse.sportsRoles.model.SportsRoles;
import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.teams.service.TeamBanners;
import com.force.pulse.teams.service.TeamCodes;
import com.force.pulse.teams.service.TeamRoleFinder;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentTeam.dto.AddTeamByCodeRequest;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.tournamentTeam.dto.JoinCodeResponse;
import com.force.pulse.tournamentTeam.dto.TournamentEntryResponse;
import com.force.pulse.tournamentTeam.dto.UpdateLineUpRequest.EntryPlayer;
import com.force.pulse.tournamentTeam.dto.UpdateLineUpRequest;
import com.force.pulse.tournamentTeam.dto.TournamentTeamDetailsRequest;
import com.force.pulse.tournamentTeam.exception.TournamentRulesViolationException;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.users.exception.UserNotFoundException;
import com.force.pulse.users.model.Users;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

/**
 * Organisers adding teams to tournaments, players joining them, and changing a tournament's copy of a team. Every method locks the
 * tournament first, so two teams can't take the last place or the same player, and nothing changes while the
 * tournament is being finished.
 */
@Service
@RequiredArgsConstructor
public class TournamentTeamCommandService {

    private final TournamentTeamQueryService queryService;
    private final TeamsRepo teamsRepo;
    private final TeamMembersRepo teamMembersRepo;
    private final TournamentPermissionManager tournamentPermissions;
    private final TeamRoleFinder roleFinder;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final MatchRepo matchRepo;
    private final TournamentTeamMemberRepo tournamentTeamMemberRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final TeamBanners teamBanners;
    private final FileStorageService fileService;
    private final MediaPaths mediaPaths;
    private final UsersRepo usersRepo;
    private final TournamentRepo tournamentRepo;

    /** The organiser makes a team that exists only in this tournament. Its players are added to its line-up. */
    @Transactional
    public ResponseEntity<TournamentEntryResponse> addNewTeam(String tournamentSlug,
            TournamentTeamDetailsRequest request) {
        Tournaments tournament = managedTournament(tournamentSlug);
        TournamentTeams entry = new TournamentTeams(tournament, request.name().trim());
        checkNameFree(tournament, entry.getName());
        entry.setTeamBio(request.teamBio());
        entry.setAddress(request.address());
        return ResponseEntity.status(201).body(queryService.toResponse(enter(entry, List.of()), true));
    }

    /**
     * The organiser adds an existing team by its code. Only its admin can then manage the tournament team, and is
     * its first player unless they already play for another team here.
     */
    @Transactional
    public ResponseEntity<TournamentEntryResponse> addTeamByCode(String tournamentSlug,
            AddTeamByCodeRequest request) {
        Tournaments tournament = managedTournament(tournamentSlug);
        Teams team = teamsRepo.findByTeamCode(TeamCodes.normalise(request.teamCode()))
                .orElseThrow(() -> new TeamsNotFoundException("No team has this code"));
        TournamentTeams entry = copyOf(team, tournament, request.name());

        List<TournamentTeamMember> lineUp = new ArrayList<>();
        Users admin = team.getTeamAdmin();
        if (admin != null) {
            SportsRoles role = teamMembersRepo.findByTeam_IdAndPlayer_Id(team.getId(), admin.getId())
                    .map(TeamMembers::getRole).orElse(null);
            TournamentTeamMember member = new TournamentTeamMember(admin, role);
            if (enteredElsewhere(tournament, null, List.of(member)).isEmpty())
                lineUp.add(member);
        }
        return ResponseEntity.status(201).body(queryService.toResponse(enter(entry, lineUp), queryService.canManage(entry)));
    }

    @Transactional
    public ResponseEntity<Void> updateDetails(Long tournamentTeamId, TournamentTeamDetailsRequest request) {
        TournamentTeams entry = editableEntry(tournamentTeamId);
        String name = request.name().trim();
        if (tournamentTeamRepo.existsByTournament_IdAndNameIgnoreCaseAndIdNot(entry.getTournament().getId(), name,
                tournamentTeamId))
            throw nameTaken(name);
        entry.setName(name);
        entry.setTeamBio(request.teamBio());
        entry.setAddress(request.address());
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> updateBanner(Long tournamentTeamId, MultipartFile banner) {
        TournamentTeams entry = editableEntry(tournamentTeamId);
        String previous = entry.getBanner();
        try {
            entry.setBanner(fileService.store(banner, mediaPaths.teamBannerPath()));
        } catch (IOException e) {
            throw new IllegalArgumentException("Can't upload the banner right now");
        }
        tournamentTeamRepo.flush();
        teamBanners.deleteIfUnused(previous);
        return ResponseEntity.noContent().build();
    }

    @Transactional
    public ResponseEntity<Void> updateLineUp(Long tournamentTeamId, UpdateLineUpRequest request) {
        TournamentTeams entry = editableEntry(tournamentTeamId);
        List<TournamentTeamMember> current = entry.getMembers();
        List<TournamentTeamMember> lineUp = lineUp(entry.getTournament(), entry.getTeam(), request.players(), current);
        checkLineUp(entry.getTournament(), entry, lineUp);

        current.removeIf(member -> !lineUp.contains(member));
        // Someone may leave and come back under the same number, so the old rows have to go first.
        tournamentTeamRepo.flush();
        lineUp.stream().filter(member -> member.getId() == null).forEach(entry::addMember);
        return ResponseEntity.noContent().build();
    }

    /** A player joins the team that has this code. */
    @Transactional
    public ResponseEntity<TournamentEntryResponse> join(String joinCode, Long userId) {
        Long tournamentTeamId = tournamentTeamRepo.findIdByJoinCode(TeamCodes.normalise(joinCode))
                .orElseThrow(() -> new TeamsNotFoundException("No tournament team has this code"));
        TournamentTeams entry = lockedEntry(tournamentTeamId);
        checkNotFinished(entry.getTournament());
        Users user = usersRepo.findById(userId).orElseThrow(() -> new UserNotFoundException("User not found"));
        // Without a number, we couldn't tell that another team already added them by name.
        if (user.getPhoneNumber() == null)
            throw new IllegalArgumentException("Add your phone number to your profile before joining");

        List<TournamentTeamMember> players = entry.getMembers();
        boolean alreadyIn = players.stream()
                .anyMatch(member -> member.getPlayer() != null && member.getPlayer().getId().equals(userId));
        if (!alreadyIn) {
            TournamentTeamMember joining = new TournamentTeamMember(user, null);
            checkNotEnteredElsewhere(entry.getTournament(), entry, List.of(joining));
            // If this team already added them by name and number, that place becomes theirs.
            players.stream()
                    .filter(member -> member.getPlayer() == null
                            && joining.getPhoneNumber().equals(member.getPhoneNumber()))
                    .findFirst()
                    .ifPresentOrElse(member -> {
                        member.setInvitedPlayer(null);
                        member.setPlayer(user);
                    }, () -> entry.addMember(joining));
            tournamentTeamRepo.flush();
        }
        return ResponseEntity.ok(queryService.toResponse(entry, false));
    }

    /** Gives the tournament team a new code, so the old one stops working. */
    @Transactional
    public ResponseEntity<JoinCodeResponse> resetJoinCode(Long tournamentTeamId) {
        TournamentTeams entry = editableEntry(tournamentTeamId);
        entry.setJoinCode(TeamCodes.random());
        return ResponseEntity.ok(new JoinCodeResponse(entry.getJoinCode()));
    }

    /** Takes the team out of the tournament, which frees its place. For the team's owner and the tournament's managers. */
    @Transactional
    public ResponseEntity<Void> withdraw(Long tournamentTeamId) {
        TournamentTeams entry = removableEntry(tournamentTeamId);
        if (matchRepo.existsByTeam(tournamentTeamId))
            throw new TournamentRulesViolationException(
                    "This team has matches in the tournament. Delete them or give them to another team first");
        tournamentTeamRepo.delete(entry);
        tournamentTeamRepo.flush();
        teamBanners.deleteIfUnused(entry.getBanner());
        return ResponseEntity.noContent().build();
    }

    /** For managers adding teams. They can do it before the tournament is published. */
    private Tournaments managedTournament(String slug) {
        Tournaments tournament = tournamentRepo.findBySlugForUpdate(slug)
                .orElseThrow(() -> new TournamentNotFoundException("This tournament no longer exists"));
        if (!tournamentPermissions.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("Only a tournament manager can add teams");
        checkNotFinished(tournament);
        checkNotFull(tournament);
        return tournament;
    }

    private void checkNotFull(Tournaments tournament) {
        if (tournamentTeamRepo.countByTournament_Id(tournament.getId()) >= tournament.getTotalTeams())
            throw new TournamentRulesViolationException("This tournament is full");
    }

    private void checkNameFree(Tournaments tournament, String name) {
        if (tournamentTeamRepo.existsByTournament_IdAndNameIgnoreCase(tournament.getId(), name))
            throw nameTaken(name);
    }

    private TournamentRulesViolationException nameTaken(String name) {
        return new TournamentRulesViolationException(
                "This tournament already has a team called " + name + ". Choose another name for it here.");
    }

    /** For whoever manages the team, until the tournament finishes. */
    private TournamentTeams editableEntry(Long tournamentTeamId) {
        TournamentTeams entry = lockedEntry(tournamentTeamId);
        if (!queryService.canManage(entry))
            throw new AccessDeniedException("Only the team admin can change this team");
        checkNotFinished(entry.getTournament());
        return entry;
    }

    /** For whoever manages the team and for the tournament's managers, who decide which teams take part. */
    private TournamentTeams removableEntry(Long tournamentTeamId) {
        TournamentTeams entry = lockedEntry(tournamentTeamId);
        if (!queryService.canManage(entry)
                && !tournamentPermissions.hasPermission(entry.getTournament(), TournamentPermission.EDIT))
            throw new AccessDeniedException("Only the team admin or a tournament manager can remove this team");
        checkNotFinished(entry.getTournament());
        return entry;
    }

    private TournamentTeams lockedEntry(Long tournamentTeamId) {
        tournamentRepo.findByTournamentTeamForUpdate(tournamentTeamId)
                .orElseThrow(() -> new TeamsNotFoundException("This entry no longer exists"));
        return tournamentTeamRepo.findById(tournamentTeamId)
                .orElseThrow(() -> new TeamsNotFoundException("This entry no longer exists"));
    }

    private void checkNotFinished(Tournaments tournament) {
        if (tournament.isFinished() || tournament.getTournamentStatus() == TournamentStatus.DELETED)
            throw new IllegalArgumentException("This tournament has finished, so its teams can't be changed");
    }

    /** `name` replaces the team's own name in this tournament, if given. */
    private TournamentTeams copyOf(Teams team, Tournaments tournament, String name) {
        if (team.getSport() != tournament.getSport())
            throw new TournamentRulesViolationException(
                    "This tournament is for " + tournament.getSport().name().toLowerCase(Locale.ROOT) + " teams");
        if (tournamentTeamRepo.existsByTournament_IdAndTeam_Id(tournament.getId(), team.getId()))
            throw new IllegalArgumentException("This team has already entered this tournament");
        TournamentTeams entry = new TournamentTeams(tournament, team);
        entry.setName((name == null || name.isBlank() ? team.getName() : name).trim());
        checkNameFree(tournament, entry.getName());
        return entry;
    }

    private TournamentTeams enter(TournamentTeams entry, List<TournamentTeamMember> lineUp) {
        lineUp.forEach(entry::addMember);
        return tournamentTeamRepo.saveAndFlush(entry);
    }

    /** The chosen players: from the team's squad, already in the line-up, or new to this tournament team. */
    private List<TournamentTeamMember> lineUp(Tournaments tournament, Teams team, List<EntryPlayer> chosen,
            List<TournamentTeamMember> current) {
        Map<Long, Users> members = team == null ? Map.of()
                : teamMembersRepo.findByTeam_Id(team.getId()).stream()
                        .map(TeamMembers::getPlayer).collect(Collectors.toMap(Users::getId, Function.identity()));
        Map<Long, InvitedPlayer> added = team == null ? Map.of()
                : invitedPlayerRepo.findByTeam_IdOrderById(team.getId()).stream()
                        .collect(Collectors.toMap(InvitedPlayer::getId, Function.identity()));

        List<TournamentTeamMember> lineUp = new ArrayList<>();
        for (EntryPlayer choice : chosen) {
            if (Stream.of(choice.playerId(), choice.invitedPlayerId(), choice.memberId(), choice.name())
                    .filter(Objects::nonNull).count() != 1)
                throw new IllegalArgumentException("Choose each player from the team, or give their name");
            if (choice.name() != null && (choice.name().isBlank() || choice.phoneNumber() == null))
                throw new IllegalArgumentException("Enter the name and phone number of each new player");
            SportsRoles role = roleFinder.find(choice.roleId(), tournament.getSport());

            TournamentTeamMember member = current.stream().filter(item -> isChosen(item, choice)).findFirst()
                    .orElse(null);
            if (member != null)
                member.setRole(role);
            else if (choice.name() != null)
                member = new TournamentTeamMember(choice.name().trim(),
                        PhoneNumbers.require(choice.phoneNumber()), role);
            else if (choice.playerId() != null && members.containsKey(choice.playerId()))
                member = new TournamentTeamMember(members.get(choice.playerId()), role);
            else if (choice.invitedPlayerId() != null && added.containsKey(choice.invitedPlayerId()))
                member = new TournamentTeamMember(added.get(choice.invitedPlayerId()), role);
            else
                throw new IllegalArgumentException("Every player must be in the team first");
            lineUp.add(member);
        }
        return lineUp;
    }

    private boolean isChosen(TournamentTeamMember member, EntryPlayer choice) {
        if (choice.memberId() != null)
            return choice.memberId().equals(member.getId());
        if (choice.playerId() != null)
            return member.getPlayer() != null && choice.playerId().equals(member.getPlayer().getId());
        return choice.invitedPlayerId() != null && member.getInvitedPlayer() != null
                && choice.invitedPlayerId().equals(member.getInvitedPlayer().getId());
    }

    private void checkLineUp(Tournaments tournament, TournamentTeams entry, List<TournamentTeamMember> lineUp) {
        Set<Object> seen = new HashSet<>();
        for (TournamentTeamMember member : lineUp) {
            Object person = member.getPlayer() != null ? member.getPlayer()
                    : member.getInvitedPlayer() != null ? member.getInvitedPlayer() : member;
            // The same number twice is one person, added both with and without their account.
            if (!seen.add(person) || member.getPhoneNumber() != null && !seen.add(member.getPhoneNumber()))
                throw new IllegalArgumentException(member.getPlayerName() + " was chosen twice");
        }
        checkNotEnteredElsewhere(tournament, entry, lineUp);
    }

    private void checkNotEnteredElsewhere(Tournaments tournament, TournamentTeams entry,
            List<TournamentTeamMember> lineUp) {
        String alreadyEntered = enteredElsewhere(tournament, entry, lineUp).stream()
                .map(TournamentTeamMember::getPlayerName).collect(Collectors.joining(", "));
        if (!alreadyEntered.isEmpty())
            throw new TournamentRulesViolationException(
                    "Already playing for another team in this tournament: " + alreadyEntered + ".");
    }

    /**
     * Those in the line-up who play for another team. One person plays for one team per tournament. Players without an account are recognised by their number.
     * The database enforces this too; checking here says who the player is.
     */
    private List<TournamentTeamMember> enteredElsewhere(Tournaments tournament, TournamentTeams entry,
            List<TournamentTeamMember> lineUp) {
        Set<Long> ids = new HashSet<>();
        Set<String> phones = new HashSet<>();
        for (TournamentTeamMember entered : tournamentTeamMemberRepo.findByTournament_Id(tournament.getId())) {
            if (entry != null && entered.getTournamentTeam().getId().equals(entry.getId()))
                continue;
            if (entered.getPhoneNumber() != null)
                phones.add(entered.getPhoneNumber());
            if (entered.getPlayer() != null) {
                ids.add(entered.getPlayer().getId());
                // They may have changed or added their number since.
                String phone = PhoneNumbers.lastTenDigits(entered.getPlayer().getPhoneNumber());
                if (phone != null)
                    phones.add(phone);
            }
        }
        return lineUp.stream()
                .filter(member -> member.getPlayer() != null && ids.contains(member.getPlayer().getId())
                        || member.getPhoneNumber() != null && phones.contains(member.getPhoneNumber()))
                .toList();
    }
}
