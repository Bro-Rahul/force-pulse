package com.force.pulse.tournamentCategory.service;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournamentCategory.dto.CreateTournamentCategoryRequest;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryNotFoundException;
import com.force.pulse.tournamentCategory.mapper.TournamentCategoryMapper;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournamentCategory.repository.TournamentCategoryRepo;
import com.force.pulse.tournaments.repository.TournamentRepo;
import com.force.pulse.tournamentCategory.validator.TournamentCategoryValidator;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizerTournamentCategoryCommandService {

    private final TournamentCategoryRepo tournamentCategoryRepo;
    private final TournamentPermissionManager permissions;
    private final TournamentRepo tournamentRepo;
    private final TournamentCategoryMapper tournamentCategoryMapper;
    private final TournamentCategoryRepo categoryRepo;
    private final TournamentCategoryValidator validator;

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

        TournamentCategory category = tournamentCategoryMapper.toEntity(request, tournament);
        tournamentCategoryRepo.save(category);
        return ResponseEntity.status(201).build();
    }

    @Transactional
    public ResponseEntity<Void> updateTournamentCategoryDetails(CreateTournamentCategoryRequest request,
            String slug,
            Long categoryId) {

        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        boolean hasPermission = permissions.hasPermission(tournament, TournamentPermission.EDIT);
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");

        validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());
        TournamentCategory category = categoryRepo.findByIdAndTournament_Id(categoryId, tournament.getId()).orElseThrow(
                () -> new TournamentCategoryNotFoundException(
                        "No Such Tournament Category Found in this tournament"));
        tournamentCategoryMapper.updateTournamentCategoryDetails(request, category);
        tournamentCategoryRepo.save(category);
        return ResponseEntity.ok().build();
    }

    @Transactional
    public ResponseEntity<Void> deleteCategoryById(String slug, Long categoryId) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

        boolean hasPermission = permissions.hasPermission(tournament, TournamentPermission.EDIT);
        if (!hasPermission)
            throw new AccessDeniedException("Permission Deny");
        // Permission was checked for this tournament only, so the category must belong to it.
        TournamentCategory category = categoryRepo.findByIdAndTournament_Id(categoryId, tournament.getId()).orElseThrow(
                () -> new TournamentCategoryNotFoundException(
                        "No Such Tournament Category Found in this tournament"));
        tournamentCategoryRepo.delete(category);
        return ResponseEntity.ok().build();
    }

}
