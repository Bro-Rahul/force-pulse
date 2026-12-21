package com.force.pulse.dto.tournamentTeam;

import java.util.List;
import lombok.Data;

@Data
public class TournamentTeamRegisterationRequest {

    private String teamName;

    private Long teamId;

    private String teamBanner;

    private List<TeamMembersDetailRequest> playersList;

}
