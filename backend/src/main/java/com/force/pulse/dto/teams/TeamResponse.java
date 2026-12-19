package com.force.pulse.dto.teams;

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

    private String teamName;

    private String teamBanner;

    private List<PlayerDetail> teamPlayers;

}
