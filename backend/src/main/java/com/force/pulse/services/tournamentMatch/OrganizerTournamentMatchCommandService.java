package com.force.pulse.services.tournamentMatch;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.constants.tournament.TournamentPermission;
import com.force.pulse.dto.tournamentMatches.CreateTournamentMatchRequest;
import com.force.pulse.exceptions.tournament.tournamentExceptions.TournamentNotFoundException;
import com.force.pulse.exceptions.tournamentMatch.exceptions.TournamentMatchNotFoundException;
import com.force.pulse.mappers.TournamentMatchMapper;
import com.force.pulse.models.tournaments.TournamentMatches;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.permissions.TournamentPermissionManager;
import com.force.pulse.repo.TournamentMatchRepo;
import com.force.pulse.repo.TournamentRepo;
import com.force.pulse.validators.tounamentMatcheValidator.TournamentMatchValidator;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizerTournamentMatchCommandService {

        private final TournamentMatchRepo tournamentMatchRepo;
        private final TournamentPermissionManager permissions;
        private final TournamentRepo tournamentRepo;
        private final TournamentMatchMapper tournamentMatchMapper;
        private final TournamentMatchRepo matchRepo;
        private final TournamentMatchValidator validator;

        @Transactional
        public ResponseEntity<Void> createTournamentMatch(
                        CreateTournamentMatchRequest request,
                        Long tournamentId) {
                Tournaments tournament = tournamentRepo.findById(tournamentId)
                                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

                permissions.checkPermission(tournament, TournamentPermission.EDIT);
                validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());

                TournamentMatches match = tournamentMatchMapper.toEntity(request, tournament);
                tournamentMatchRepo.save(match);
                return ResponseEntity.status(201).build();
        }

        @Transactional
        public ResponseEntity<Void> updateTournamentMatchDetails(CreateTournamentMatchRequest request,
                        Long tournamentId,
                        Long matchId) {

                Tournaments tournament = tournamentRepo.findById(tournamentId)
                                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

                permissions.checkPermission(tournament, TournamentPermission.EDIT);
                validator.validateSportMatch(request.getSelectedSports(), request.getAdditionalDetails());
                TournamentMatches match = matchRepo.findById(matchId).orElseThrow(
                                () -> new TournamentMatchNotFoundException(
                                                "No Such Tournament Match Found in this tournament"));
                tournamentMatchMapper.updateTournamentMatchDetails(request, match);
                tournamentMatchRepo.save(match);
                return ResponseEntity.ok().build();
        }

        @Transactional
        public ResponseEntity<Void> deleteMatchById(Long tournamentId, Long matchId) {
                Tournaments tournament = tournamentRepo.findById(tournamentId)
                                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));

                permissions.checkPermission(tournament, TournamentPermission.EDIT);
                tournamentMatchRepo.deleteById(matchId);
                return ResponseEntity.ok().build();
        }

}
