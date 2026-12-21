package com.force.pulse.tournamentCategory.validator;

import java.util.Set;

import org.springframework.stereotype.Component;

import com.force.pulse.tournamentCategory.dto.CricketSport;
import com.force.pulse.tournamentCategory.dto.SportSpecificDetails;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;

@Component
@RequiredArgsConstructor
public class CricketValidator implements SportValidator {

    private final Validator validator;
    private final ObjectMapper objectMapper;

    @Override
    public void validate(SportSpecificDetails specificDetails) {
        if (specificDetails == null || specificDetails.getSport() == null)
            throw new IllegalArgumentException("Football data is required");

        // `sport` is declared as Object, so Jackson gives us a Map here — convert it.
        CricketSport cricket;
        try {
            cricket = objectMapper.convertValue(specificDetails.getSport(), CricketSport.class);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid Cricket data: " + e.getMessage());
        }

        Set<ConstraintViolation<CricketSport>> err = validator.validate(cricket);
        if (!err.isEmpty())
            throw new ConstraintViolationException(err);
    }

}
