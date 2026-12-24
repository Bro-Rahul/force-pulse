package com.force.pulse.tournaments.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicControlResponse;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournamentAccess.model.TournamentPermission;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.mapper.TournamentMapper;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournaments.permission.TournamentPermissionManager;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrganizeTournamentQueryService {

    private final TournamentRepo tournamentRepo;
    private final TournamentMapper tournamentMapper;
    private final TournamentPermissionManager permissionManager;

    public ResponseEntity<List<TournamentDetailsResponse>> listUserManageTournaments(Long userId) {
        return ResponseEntity.ok(tournamentRepo.listAllTournamentsManagedByUser(userId));

    }

    public ResponseEntity<TournamentBaseDetails> getTournamentBaseDetails(String slug) {
        editableTournament(slug);
        TournamentBaseDetails tournament = tournamentRepo.findTournamentBaseDetailBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits"));

        return ResponseEntity.ok(tournament);

    }

    public ResponseEntity<TournamentSportDetails> getSportDetails(String slug) {
        return ResponseEntity.ok(tournamentMapper.toSportDetails(editableTournament(slug)));
    }

    public ResponseEntity<List<Facility>> getFacilities(String slug) {
        return ResponseEntity.ok(editableTournament(slug).getMetaDetail().facilities());
    }

    private Tournaments editableTournament(String slug) {
        Tournaments tournament = tournamentRepo.findBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("No Such Tournament Exits"));
        if (!permissionManager.hasPermission(tournament, TournamentPermission.EDIT))
            throw new AccessDeniedException("You don't have permission to edit this tournament");
        return tournament;
    }

    public ResponseEntity<TournamentPublicControlResponse> getTournamentPublicDetail(String slug) {
        return ResponseEntity.ok(tournamentRepo.getTournamentPublicDetail(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found")));
    }
}
