package com.force.pulse.tournaments.dto.organizer;

import java.time.LocalDate;
import java.util.List;
import com.force.pulse.facilities.FacilitiesDemandsRequest;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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
    @Size(max = 100)
    private String organiserName;
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid Indian mobile number")
    private String organiserPhone;

    private List<FacilitiesDemandsRequest> facilities;

}
