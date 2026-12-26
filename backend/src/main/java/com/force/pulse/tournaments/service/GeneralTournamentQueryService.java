package com.force.pulse.tournaments.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.force.pulse.tournamentAccess.repository.TournamentAccessControlRepo;
import com.force.pulse.tournaments.dto.organizer.TournamentBaseDetails;
import com.force.pulse.tournaments.dto.organizer.TournamentDetailsResponse;
import com.force.pulse.tournaments.dto.organizer.TournamentPublicDetail;
import com.force.pulse.tournaments.mapper.TournamentMapper;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;
import com.force.pulse.tournaments.exception.TournamentNotFoundException;
import com.force.pulse.tournaments.repository.TournamentRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GeneralTournamentQueryService {

    private final TournamentRepo tournamentRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final TournamentMapper tournamentMapper;
    private final TournamentAccessControlRepo accessControlRepo;

    public ResponseEntity<List<TournamentDetailsResponse>> listPublicTournaments() {
        return ResponseEntity.ok(tournamentRepo.listPublicTournaments());
    }

    public ResponseEntity<TournamentPublicDetail> getPublicTournament(String slug) {
        Tournaments tournament = tournamentRepo.findPublicTournamentBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        TournamentBaseDetails details = tournamentRepo.findTournamentBaseDetailBySlug(slug)
                .orElseThrow(() -> new TournamentNotFoundException("Tournament Not Found"));
        return ResponseEntity.ok(tournamentMapper.toPublicDetail(details, tournament,
                tournamentTeamRepo.countByTournament_Id(tournament.getId()),
                accessControlRepo.findByTournament_IdOrderById(tournament.getId())));
    }
}
