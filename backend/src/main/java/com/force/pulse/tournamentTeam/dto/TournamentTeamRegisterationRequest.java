package com.force.pulse.tournamentTeam.dto;

import java.util.List;
import lombok.Data;

@Data
public class TournamentTeamRegisterationRequest {

    private String teamName;

    private Long teamId;

    private List<TeamMembersDetailRequest> playersList;

}
