package com.force.pulse.tournaments.dto.organizer;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record TournamentBaseDetails(
        String name,
        String banner,
        String slug,
        String description,
        LocalDateTime startDate,
        LocalDateTime endDate,
        String city,
        String venue,
        String gameRules,
        String termsAndConditions,
        @Size(max = 100) String organiserName,
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid Indian mobile number") String organiserPhone) {

    public TournamentBaseDetails withoutPhone() {
        return new TournamentBaseDetails(name, banner, slug, description, startDate, endDate, city, venue, gameRules,
                termsAndConditions, organiserName, null);
    }
}
