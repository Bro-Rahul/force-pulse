package com.force.pulse.validators.tournamentCategoryValidator;

import java.util.Set;

import org.springframework.stereotype.Component;

import com.force.pulse.dto.sports.FootBallSport;
import com.force.pulse.dto.tournamentCategories.SportSpecificDetails;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Component
@RequiredArgsConstructor
public class FootBallValidator implements SportValidator {

    private final Validator validator;
    private final ObjectMapper objectMapper;

    @Override
    public void validate(SportSpecificDetails specificDetails) {
        if (specificDetails == null || specificDetails.getSport() == null)
            throw new IllegalArgumentException("Football data is required");

        // `sport` is declared as Object, so Jackson gives us a Map here — convert it.
        FootBallSport footBall;
        try {
            footBall = objectMapper.convertValue(specificDetails.getSport(), FootBallSport.class);
        } catch (JacksonException e) {
            throw new IllegalArgumentException("Invalid football data: " + e.getOriginalMessage());
        }

        Set<ConstraintViolation<FootBallSport>> err = validator.validate(footBall);
        if (!err.isEmpty())
            throw new ConstraintViolationException(err);
    }
}
