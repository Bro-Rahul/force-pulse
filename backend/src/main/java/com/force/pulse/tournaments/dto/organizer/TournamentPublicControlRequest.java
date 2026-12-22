package com.force.pulse.tournaments.dto.organizer;

import com.force.pulse.tournaments.model.TournamentStatus;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TournamentPublicControlRequest {

    @NotNull
    public TournamentStatus status;

    @NotNull
    public boolean acceptRegistrations;

}
