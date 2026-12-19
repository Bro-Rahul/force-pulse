package com.force.pulse.dto.teams.tournamentRegisteration;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TeamRegisterationRequest {

    @NotBlank
    private Long tournamentCategoryId;

    @NotBlank
    private String teamName;

    @NotNull
    @Valid
    private List<@NotNull PlayerRegisterationRequest> playersList;
}