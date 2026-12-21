package com.force.pulse.teams.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
public class TeamResponse {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlayerDetail {
        private String username;
        private Long id;
        private String avatar;
    }

    private Long teamId;

    private String teamName;

    private String slug;

    private String teamBanner;

    private String teamBio;

    private String address;

    private String adminName;

    private Long adminId;

    private List<PlayerDetail> teamPlayers;

}
