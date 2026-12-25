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
import com.force.pulse.users.model.Users;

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
        List<TournamentPublicDetail.Official> officials = accessControlRepo
                .findByTournament_IdOrderById(tournament.getId()).stream()
                .map(access -> {
                    Users user = access.getUser();
                    return new TournamentPublicDetail.Official(user.getId(), user.getUsername(), user.getAvatarUrl(),
                            user.getEmail(), user.getPhoneNumber(), access.getPermissions());
                })
                .toList();
        return ResponseEntity.ok(new TournamentPublicDetail(details,
                tournament.getTournamentStatus(),
                tournamentTeamRepo.countByTournament_Id(tournament.getId()),
                tournamentMapper.toSportDetails(tournament), tournament.getMetaDetail().facilities(),
                officials));
    }
}
