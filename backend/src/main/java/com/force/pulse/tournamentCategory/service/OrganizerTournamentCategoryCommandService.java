package com.force.pulse.tournamentCategory.service;

import java.util.Objects;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentCategory.dto.CreateTournamentCategoryRequest;
import com.force.pulse.tournamentCategory.dto.TournamentCategoryResponse;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryRulesViolationException;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournamentCategory.mapper.TournamentCategoryMapper;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.tournamentCategory.validator.TournamentCategoryValidator;

import com.github.slugify.Slugify;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizerTournamentCategoryCommandService {

    private final TournamentCategoryRepo tournamentCategoryRepo;
    private final TournamentPermissionManager permissions;
    private final TournamentRepo tournamentRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentCategoryMapper tournamentCategoryMapper;
    private final TournamentCategoryValidator validator;
    private final Slugify slugify;

    /**
     * Sets the slug from the division name and saves the category. If another
     * category of the same tournament already has that slug ("Under 19" /
     * "under-19"), this category's id is added to keep it unique:
     * "under-19" -> "under-19-52".
     * A new category has no id yet, so in that case it is first saved with a
     * temporary unique slug, then given the real one.
     */
    private TournamentCategory saveWithUniqueSlug(TournamentCategory category) {
        String slug = slugify.slugify(category.getDivisionName());
        if (slug.isBlank())
            slug = "category";

        Long tournamentId = category.getTournament().getId();
        boolean slugTaken = category.getId() == null
                ? tournamentCategoryRepo.existsByTournament_IdAndSlug(tournamentId, slug)
                : tournamentCategoryRepo.existsByTournament_IdAndSlugAndIdNot(tournamentId, slug, category.getId());

        if (!slugTaken) {
            category.setSlug(slug);
            return tournamentCategoryRepo.save(category);
        }

        if (category.getId() == null) {
            category.setSlug(UUID.randomUUID().toString());
            category = tournamentCategoryRepo.save(category);
        }
        category.setSlug(slug + "-" + category.getId());
        return tournamentCategoryRepo.save(category);
    }

    private void checkDivisionNameFree(Tournaments tournament, String divisionName) {
        if (tournamentCategoryRepo.existsByTournament_IdAndDivisionName(tournament.getId(), divisionName))
            throw new IllegalArgumentException("This tournament already has a division called " + divisionName
                    + ". Choose another name.");
    }

    /** The limit can't go below the number of teams already in. */
    private void checkTeamsFit(TournamentCategory category, int totalTeams) {
        long registered = tournamentTeamRepo.countByTournamentCategory_Id(category.getId());
        if (totalTeams >= registered)
            return;
        long extra = registered - totalTeams;
        throw new TournamentCategoryRulesViolationException("This category already has " + registered
                + " teams. Remove at least " + extra + (extra == 1 ? " team" : " teams")
                + " from it before lowering the limit to " + totalTeams + ".");
    }

    @Transactional
    public ResponseEntity<Void> createTournamentCategory(
            CreateTournamentCategoryRequest request,
            String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        boolean hasPermission = permissions.hasPermission(tournament, TournamentPermission.EDIT);
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");
        validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());

        request.setDivisionName(request.getDivisionName().trim());
        checkDivisionNameFree(tournament, request.getDivisionName());

        TournamentCategory category = tournamentCategoryMapper.toEntity(request, tournament);
        saveWithUniqueSlug(category);
        return ResponseEntity.status(201).build();
    }

    @Transactional
    public ResponseEntity<TournamentCategoryResponse> updateTournamentCategoryDetails(
            CreateTournamentCategoryRequest request,
            String slug,
            String categorySlug) {

        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        boolean hasPermission = permissions.hasPermission(tournament, TournamentPermission.EDIT);
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");

        validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());
        // Locked, so no team can register between counting the teams and saving the new limit.
        TournamentCategory category = tournamentCategoryRepo.findBySlugsForUpdate(slug, categorySlug)
                .orElseThrow(
                        () -> new TournamentCategoryNotFoundException(
                                "No Such Tournament Category Found in this tournament"));
        checkTeamsFit(category, request.getTotalTeams());
        String previousName = category.getDivisionName();
        request.setDivisionName(request.getDivisionName().trim());
        if (!request.getDivisionName().equals(previousName))
            checkDivisionNameFree(tournament, request.getDivisionName());
        tournamentCategoryMapper.updateTournamentCategoryDetails(request, category);

        boolean nameChanged = !Objects.equals(previousName, category.getDivisionName());
        category = nameChanged ? saveWithUniqueSlug(category) : tournamentCategoryRepo.save(category);

        return ResponseEntity.ok(tournamentCategoryRepo.findTournamentCategoryDetailBySlug(slug, category.getSlug())
                .orElseThrow(TournamentCategoryNotFoundException::new));
    }

    @Transactional
    public ResponseEntity<Void> deleteCategoryBySlug(String slug, String categorySlug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        boolean hasPermission = permissions.hasPermission(tournament, TournamentPermission.EDIT);
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");
        TournamentCategory category = tournamentCategoryRepo.findByTournament_SlugAndSlug(slug, categorySlug)
                .orElseThrow(
                        () -> new TournamentCategoryNotFoundException(
                                "No Such Tournament Category Found in this tournament"));
        tournamentCategoryRepo.delete(category);
        return ResponseEntity.ok().build();
    }

}
