package com.force.pulse.matches.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.force.pulse.matches.dto.MatchResponse;
import com.force.pulse.matches.exception.MatchNotFoundException;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.repository.MatchRepo;
import com.force.pulse.tournaments.model.TournamentStatus;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MatchQueryService {

    private final MatchRepo matchRepo;
    private final MatchMapper matchMapper;

    @Transactional(readOnly = true)
    public MatchResponse getMatch(Long matchId) {
        return matchRepo.findById(matchId)
                .filter(match -> match.getTournament().getTournamentStatus() != TournamentStatus.DELETED)
                .map(matchMapper::toResponse)
                .orElseThrow(MatchNotFoundException::new);
    }
}
