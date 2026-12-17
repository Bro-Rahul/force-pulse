package com.force.pulse.dto.tournaments.organize;

import java.time.LocalDate;
import java.util.List;
import com.force.pulse.dto.Forcefacility.FacilitiesDemandsRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateNewTournamentRequest {

    private String name;

    private String slug;

    private String description;

    private LocalDate startDate;

    private LocalDate endDate;

    private String city;

    private String venue;

    private String gameRules;

    private String termsAndConditions;

    private List<FacilitiesDemandsRequest> facilities;

}
