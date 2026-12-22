package com.force.pulse.teams.dto;

import java.util.List;

import com.force.pulse.tournamentCategory.model.AvailableSports;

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
        private Long roleId;
        private String roleName;
    }

    /** A squad player without an account. Only the owner gets their number and link. */
    public record InvitedPlayerDetail(Long id, String name, String phoneNumber, Long roleId, String roleName,
            String inviteToken) {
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

    private AvailableSports sport;

    /** Only sent to the team owner. */
    private String inviteToken;
    private List<InvitedPlayerDetail> invitedPlayers;

}
