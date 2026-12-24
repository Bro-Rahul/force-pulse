package com.force.pulse.teams.service;

import java.io.IOException;

import org.springframework.stereotype.Component;

import com.force.pulse.common.storage.FileStorageService;
import com.force.pulse.teams.repository.TeamsRepo;
import com.force.pulse.tournamentTeam.repository.TournamentTeamRepo;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** A tournament team starts with its team's banner file, so a file may still be in use after one of them drops it. */
@Slf4j
@Component
@RequiredArgsConstructor
public class TeamBanners {

    private final TeamsRepo teamsRepo;
    private final TournamentTeamRepo tournamentTeamRepo;
    private final FileStorageService fileService;

    /** Call after the team or tournament team that used it has been changed or deleted. */
    public void deleteIfUnused(String banner) {
        if (banner == null || banner.isBlank() || teamsRepo.existsByBanner(banner)
                || tournamentTeamRepo.existsByBanner(banner))
            return;
        try {
            fileService.delete(banner);
        } catch (IOException | SecurityException e) {
            log.warn("Could not delete old team banner {}", banner, e);
        }
    }
}
