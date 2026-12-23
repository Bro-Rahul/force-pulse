package com.force.pulse.tournamentTeam.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Locale;
import java.util.List;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.users.model.Users;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.teams.exception.TeamsNotFoundException;
import com.force.pulse.teams.model.TeamMembers;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.teams.permission.TeamPermissions;
import com.force.pulse.teams.repository.InvitedPlayerRepo;
import com.force.pulse.teams.repository.TeamMembersRepo;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.service.TeamCommandService;
import com.force.pulse.teams.service.TeamMemberCommandService;
import com.force.pulse.teams.service.TeamRoleFinder;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryRulesViolationException;
import com.force.pulse.tournamentCategory.model.TeamRegisterationStatus;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.dto.PlayerRegisterationRequest;
import com.force.pulse.tournamentTeam.dto.RegisteredTeamData;
import com.force.pulse.tournamentTeam.dto.TeamRegisterationRequest;
import com.force.pulse.tournamentTeam.dto.TeamRegisterationResponse;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest.EntryPlayer;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournamentTeam.validator.TeamRegisterationValidator;
import com.force.pulse.tournamentTeam.validator.TournamentTeamValidator;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.users.mapper.UsersMapper;
import com.force.pulse.users.repository.UsersRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
public class TournamentTeamCommandService {

    private final TournamentTeamValidator tournamentTeamValidator;
    private final TeamsRepo teamsRepo;
    private final TeamMembersRepo teamMembersRepo;
    private final TeamPermissions teamPermissions;
    private final TournamentPermissionManager tournamentPermissions;
    private final TeamRoleFinder roleFinder;
    private final TournamentCategoryRepo tournamentCategoryRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentTeamMemberRepo tournamentTeamMemberRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;
    private final TeamRegisterationValidator teamRegisterationValidator;
    private final TeamCommandService teamCommandService;
    private final TeamMemberCommandService teamMemberCommandService;
    private final UsersRepo usersRepo;
    private final UsersMapper usersMapper;
    private final TournamentRepo tournamentRepo;
    private final ObjectMapper objectMapper;

    @Transactional
    public ResponseEntity<Void> registerTeamForTournamentCategory(String tournamentSlug, String categorySlug,
            TournamentTeamRegisterationRequest request) {
        Teams team = teamsRepo.findById(request.teamId()).orElseThrow(TeamsNotFoundException::new);
        if (!teamPermissions.hasPermission(team))
            throw new AccessDeniedException("Only the team owner can enter this team");

        // Locked, so two teams can't both take the last place.
        TournamentCategory category = tournamentCategoryRepo.findBySlugsForUpdate(tournamentSlug, categorySlug)
                .orElseThrow(() -> new TournamentCategoryNotFoundException("This category no longer exists"));
        checkOpen(category);
        checkCanEnter(category, team);

        List<TournamentTeamMember> lineUp = lineUp(team, request.players());
        List<Users> withAccount = lineUp.stream().map(TournamentTeamMember::getPlayer).filter(Objects::nonNull)
                .toList();
        tournamentTeamValidator.validateLineUp(category, withAccount, lineUp.size() - withAccount.size());
        checkNotEnteredElsewhere(category.getId(), lineUp);
        enter(team, category, lineUp, Map.of());
        return ResponseEntity.status(201).build();
    }

    /**
     * Registers a new team: creates accounts for players who have none, creates the team with the signed-in
     * user as its owner, and enters it in the category. If any step fails, nothing is saved.
     */
    @Transactional
    public ResponseEntity<TeamRegisterationResponse> registerNewTeam(String tournamentSlug, String categorySlug,
            TeamRegisterationRequest request) {
        // Locked, so two teams can't both take the last place.
        TournamentCategory category = tournamentCategoryRepo.findBySlugsForUpdate(tournamentSlug, categorySlug)
                .orElseThrow(() -> new TournamentCategoryNotFoundException("This category no longer exists"));
        checkOpen(category);

        List<PlayerRegisterationRequest> players = request.getPlayersList();
        players.forEach(player -> {
            player.setEmail(player.getEmail().trim().toLowerCase(Locale.ROOT));
            player.setUsername(player.getUsername().trim());
        });
        Map<String, Users> accounts = usersRepo
                .findByLowerCaseEmailIn(players.stream().map(PlayerRegisterationRequest::getEmail).toList()).stream()
                .collect(Collectors.toMap(user -> user.getEmail().toLowerCase(Locale.ROOT), Function.identity(),
                        (first, other) -> first));
        // What players said about themselves counts, not what someone else typed to get them into a category.
        Set<String> differentGender = new HashSet<>();
        Set<String> differentBirthDate = new HashSet<>();
        for (PlayerRegisterationRequest player : players) {
            Users account = accounts.get(player.getEmail());
            if (account != null && account.getGender() != null) {
                if (account.getGender() != player.getGender())
                    differentGender.add(player.getEmail());
                player.setGender(account.getGender());
            }
            if (account != null && account.getDateOfBirth() != null) {
                if (!account.getDateOfBirth().equals(player.getDateOfBirth()))
                    differentBirthDate.add(player.getEmail());
                player.setDateOfBirth(account.getDateOfBirth());
            }
        }
        teamRegisterationValidator.validateTeamRegisterationForTournamentCategory(category, players, differentGender,
                differentBirthDate);

        Map<Long, PlayerRegisterationRequest> submitted = new HashMap<>();
        List<Users> squad = new ArrayList<>();
        for (PlayerRegisterationRequest player : players) {
            Users user = accounts.get(player.getEmail());
            if (user == null)
                user = usersRepo.save(usersMapper.toNewUser(player));
            squad.add(user);
            submitted.put(user.getId(), player);
        }
        List<TournamentTeamMember> lineUp = new ArrayList<>(squad.stream()
                .map(user -> new TournamentTeamMember(null, null, user, null, null)).toList());
        checkNotEnteredElsewhere(category.getId(), lineUp);

        Teams team = teamCommandService.createNewTeam(
                new CreateNewTeamRequest(request.getTeamName().trim(), category.getSelectedSports(), null, null), null);
        // The owner is already a member.
        teamMemberCommandService.addPlayerToTeams(team, squad.stream()
                .filter(user -> !user.getId().equals(team.getTeamAdmin().getId())).toList());

        TournamentTeams entry = enter(team, category, lineUp, submitted);
        return ResponseEntity.status(201)
                .body(new TeamRegisterationResponse(entry.getId(), team.getId(), team.getSlug()));
    }

    /** Saves the entry, and a copy of its details in the tournament's data. */
    private TournamentTeams enter(Teams team, TournamentCategory category, List<TournamentTeamMember> lineUp,
            Map<Long, PlayerRegisterationRequest> submitted) {

        TournamentTeams entry = new TournamentTeams();
        entry.setTeam(team);
        entry.setTournament(category.getTournament());
        entry.setTournamentCategory(category);
        // There is no payment or approval step, so an accepted entry is complete.
        entry.setStatus(TeamRegisterationStatus.COMPLETED);
        for (TournamentTeamMember member : lineUp) {
            member.setTournamentTeam(entry);
            entry.getMembers().add(member);
        }
        tournamentTeamRepo.save(entry);

        var players = lineUp.stream()
                .map(member -> registeredPlayer(member,
                        member.getPlayer() == null ? null : submitted.get(member.getPlayer().getId())))
                .toList();
        var data = new RegisteredTeamData(entry.getId(), team.getId(), team.getName(), category.getId(),
                category.getSlug(), category.getDivisionName(), category.getSelectedSports(),
                team.getTeamAdmin().getId(), LocalDateTime.now(), players);
        tournamentRepo.saveRegistrationData(category.getTournament().getId(), entry.getId(),
                objectMapper.writeValueAsString(data));
        return entry;
    }

    /** `submitted` is what the registration form said about them; null when an existing team enters. */
    private RegisteredTeamData.Player registeredPlayer(TournamentTeamMember member,
            PlayerRegisterationRequest submitted) {
        Users user = member.getPlayer();
        String role = member.getRole() == null ? null : member.getRole().getName();
        if (user == null)
            return new RegisteredTeamData.Player(null, member.getInvitedPlayer().getId(), member.playerName(), null,
                    member.playerPhone(), null, null, role, null);
        return new RegisteredTeamData.Player(user.getId(), null, member.playerName(), user.getEmail(),
                member.playerPhone(), submitted == null ? user.getGender() : submitted.getGender(),
                submitted == null ? user.getDateOfBirth() : submitted.getDateOfBirth(), role,
                submitted == null ? null : submitted.getPlayerAdditionalDetails());
    }

    /** The chosen players, who must all be in the team's squad. */
    private List<TournamentTeamMember> lineUp(Teams team, List<EntryPlayer> chosen) {
        Map<Long, Users> members = teamMembersRepo.findByTeam_Id(team.getId()).stream()
                .map(TeamMembers::getPlayer).collect(Collectors.toMap(Users::getId, Function.identity()));
        Map<Long, InvitedPlayer> added = invitedPlayerRepo.findByTeam_IdOrderById(team.getId()).stream()
                .collect(Collectors.toMap(InvitedPlayer::getId, Function.identity()));

        Set<Object> seen = new HashSet<>();
        List<TournamentTeamMember> lineUp = new ArrayList<>();
        for (EntryPlayer choice : chosen) {
            if ((choice.playerId() == null) == (choice.invitedPlayerId() == null))
                throw new IllegalArgumentException("Choose each player from the team");
            Users member = choice.playerId() == null ? null : members.get(choice.playerId());
            InvitedPlayer addedPlayer = choice.invitedPlayerId() == null ? null : added.get(choice.invitedPlayerId());
            if (member == null && addedPlayer == null)
                throw new IllegalArgumentException("Every player must be in the team first");
            if (!seen.add(member != null ? member : addedPlayer))
                throw new IllegalArgumentException("A player was chosen twice");
            lineUp.add(new TournamentTeamMember(null, null, member, addedPlayer,
                    roleFinder.find(choice.roleId(), team.getSport())));
        }
        return lineUp;
    }

    /**
     * One person plays for one team per category. Players without an account are
     * recognised by their number.
     */
    private void checkNotEnteredElsewhere(Long categoryId, List<TournamentTeamMember> lineUp) {
        Set<Long> ids = new HashSet<>();
        Set<String> phones = new HashSet<>();
        for (TournamentTeamMember entered : tournamentTeamMemberRepo
                .findByTournamentTeam_TournamentCategory_Id(categoryId)) {
            if (entered.getPlayer() != null)
                ids.add(entered.getPlayer().getId());
            if (entered.playerPhone() != null)
                phones.add(entered.playerPhone());
        }
        String alreadyEntered = lineUp.stream()
                .filter(member -> member.getPlayer() != null && ids.contains(member.getPlayer().getId())
                        || member.playerPhone() != null && phones.contains(member.playerPhone()))
                .map(TournamentTeamMember::playerName)
                .collect(Collectors.joining(", "));
        if (!alreadyEntered.isEmpty())
            throw new TournamentCategoryRulesViolationException(
                    "Already playing for another team in this category: " + alreadyEntered + ".");
    }

    private void checkOpen(TournamentCategory category) {
        Tournaments tournament = category.getTournament();
        if (tournament.getTournamentStatus() != TournamentStatus.LIVE)
            throw new IllegalArgumentException("This tournament isn't open for entries");
        if (tournament.getEndDate() != null && tournament.getEndDate().toLocalDate().isBefore(LocalDate.now()))
            throw new IllegalArgumentException("This tournament has finished");
        if (!Boolean.TRUE.equals(tournament.getAcceptRegistrations()))
            throw new IllegalArgumentException("This tournament isn't taking registrations right now");
        if (tournamentTeamRepo.countByTournamentCategory_Id(category.getId()) >= category.getTotalTeams())
            throw new TournamentCategoryRulesViolationException("This category is full");
    }

    private void checkCanEnter(TournamentCategory category, Teams team) {
        if (team.getSport() != category.getSelectedSports())
            throw new TournamentCategoryRulesViolationException(
                    "This category is for " + category.getSelectedSports().name().toLowerCase() + " teams");
        if (tournamentTeamRepo.existsByTournamentCategoryIdAndTeamId(category.getId(), team.getId()))
            throw new IllegalArgumentException("Your team has already entered this category");
    }

    /** Takes the team out of the tournament, which frees its place. For the team's owner and the tournament's managers. */
    @Transactional
    public ResponseEntity<Void> withdraw(Long tournamentTeamId) {
        TournamentTeams entry = tournamentTeamRepo.findById(tournamentTeamId)
                .orElseThrow(() -> new TeamsNotFoundException("This entry no longer exists"));
        if (!teamPermissions.hasPermission(entry.getTeam())
                && !tournamentPermissions.hasPermission(entry.getTournament(), TournamentPermission.EDIT))
            throw new AccessDeniedException("Only the team owner or a tournament manager can remove this team");
        tournamentRepo.removeRegistrationData(entry.getTournament().getId(), entry.getId());
        tournamentTeamRepo.delete(entry);
        return ResponseEntity.noContent().build();
    }
}
