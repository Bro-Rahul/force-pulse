package com.force.pulse.tournamentTeam.service;

import java.time.LocalDate;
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
import com.force.pulse.teams.service.TeamRoleFinder;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryRulesViolationException;
import com.force.pulse.tournamentCategory.model.TeamRegisterationStatus;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest.EntryPlayer;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournamentTeam.repository.TournamentTeamMemberRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournamentTeam.validator.TournamentTeamValidator;
import com.force.pulse.tournaments.model.TournamentStatus;
import com.force.pulse.tournaments.model.Tournaments;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TournamentTeamCommandService {

    private final TournamentTeamValidator tournamentTeamValidator;
    private final TeamsRepo teamsRepo;
    private final TeamMembersRepo teamMembersRepo;
    private final TeamPermissions teamPermissions;
    private final TeamRoleFinder roleFinder;
    private final TournamentCategoryRepo tournamentCategoryRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentTeamMemberRepo tournamentTeamMemberRepo;
    private final InvitedPlayerRepo invitedPlayerRepo;

    @Transactional
    public ResponseEntity<Void> registerTeamForTournamentCategory(String tournamentSlug, String categorySlug,
            TournamentTeamRegisterationRequest request) {
        Teams team = teamsRepo.findById(request.teamId()).orElseThrow(TeamsNotFoundException::new);
        if (!teamPermissions.hasPermission(team))
            throw new AccessDeniedException("Only the team owner can enter this team");

        // Locked, so two teams can't both take the last place.
        TournamentCategory category = tournamentCategoryRepo.findBySlugsForUpdate(tournamentSlug, categorySlug)
                .orElseThrow(() -> new TournamentCategoryNotFoundException("This category no longer exists"));
        checkOpenFor(category, team);

        List<TournamentTeamMember> lineUp = lineUp(team, request.players());
        List<Users> withAccount = lineUp.stream().map(TournamentTeamMember::getPlayer).filter(Objects::nonNull)
                .toList();
        tournamentTeamValidator.validateLineUp(category, withAccount, lineUp.size() - withAccount.size());
        checkNotEnteredElsewhere(category.getId(), lineUp);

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
        return ResponseEntity.status(201).build();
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

    private void checkOpenFor(TournamentCategory category, Teams team) {
        Tournaments tournament = category.getTournament();
        if (tournament.getTournamentStatus() != TournamentStatus.LIVE)
            throw new IllegalArgumentException("This tournament isn't open for entries");
        if (tournament.getEndDate() != null && tournament.getEndDate().toLocalDate().isBefore(LocalDate.now()))
            throw new IllegalArgumentException("This tournament has finished");
        if (team.getSport() != category.getSelectedSports())
            throw new TournamentCategoryRulesViolationException(
                    "This category is for " + category.getSelectedSports().name().toLowerCase() + " teams");
        if (tournamentTeamRepo.existsByTournamentCategoryIdAndTeamId(category.getId(), team.getId()))
            throw new IllegalArgumentException("Your team has already entered this category");
        if (tournamentTeamRepo.countByTournamentCategory_Id(category.getId()) >= category.getTotalTeams())
            throw new TournamentCategoryRulesViolationException("This category is full");
    }

    /** Takes the team out of the tournament, which frees its place. */
    @Transactional
    public ResponseEntity<Void> withdraw(Long tournamentTeamId) {
        TournamentTeams entry = tournamentTeamRepo.findById(tournamentTeamId)
                .orElseThrow(() -> new TeamsNotFoundException("This entry no longer exists"));
        if (!teamPermissions.hasPermission(entry.getTeam()))
            throw new AccessDeniedException("Only the team owner can withdraw this team");
        tournamentTeamRepo.delete(entry);
        return ResponseEntity.noContent().build();
    }
}
