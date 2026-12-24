package com.force.pulse.tournaments.dto.organizer;

import java.time.LocalDate;
import java.util.List;
import com.force.pulse.tournaments.dto.sport.TournamentSportDetails;
import com.force.pulse.tournaments.model.TournamentMetaDetail.Facility;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateNewTournamentRequest {

    @NotBlank
    private String name;

    private String slug;

    private String description;

    private LocalDate startDate;

    private LocalDate endDate;

    private String city;

    private String venue;

    private String gameRules;

    private String termsAndConditions;

    @NotNull(message = "Add the tournament's sport details")
    @Valid
    private TournamentSportDetails sportDetail;

    private List<@NotNull @Valid Facility> facilities;

}
