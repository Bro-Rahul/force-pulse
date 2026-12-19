package com.force.pulse.services.tournamentCategory.organizer;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.dto.tournamentCategories.CreateTournamentCategoryRequest;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryNotFoundException;
import com.force.pulse.mappers.TournamentCategoryMapper;
import com.force.pulse.models.tournaments.TournamentCategory;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.permissions.TournamentPermissionManager;
import com.force.pulse.repo.TournamentCategoryRepo;
import com.force.pulse.repo.TournamentRepo;
import com.force.pulse.validators.tournamentCategoryValidator.TournamentCategoryValidator;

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
                        Long tournamentId) {
                Tournaments tournament = tournamentRepo.findById(tournamentId)
                                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

                permissions.checkPermission(tournament, TournamentPermission.EDIT);
                validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());

                TournamentCategory category = tournamentCategoryMapper.toEntity(request, tournament);
                tournamentCategoryRepo.save(category);
                return ResponseEntity.status(201).build();
        }

        @Transactional
        public ResponseEntity<Void> updateTournamentCategoryDetails(CreateTournamentCategoryRequest request,
                        Long tournamentId,
                        Long categoryId) {

                Tournaments tournament = tournamentRepo.findById(tournamentId)
                                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

                permissions.checkPermission(tournament, TournamentPermission.EDIT);
                validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());
                TournamentCategory category = categoryRepo.findById(categoryId).orElseThrow(
                                () -> new TournamentCategoryNotFoundException(
                                                "No Such Tournament Category Found in this tournament"));
                tournamentCategoryMapper.updateTournamentCategoryDetails(request, category);
                tournamentCategoryRepo.save(category);
                return ResponseEntity.ok().build();
        }

        @Transactional
        public ResponseEntity<Void> deleteCategoryById(Long tournamentId, Long categoryId) {
                Tournaments tournament = tournamentRepo.findById(tournamentId)
                                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

                permissions.checkPermission(tournament, TournamentPermission.EDIT);
                tournamentCategoryRepo.deleteById(categoryId);
                return ResponseEntity.ok().build();
        }

}
