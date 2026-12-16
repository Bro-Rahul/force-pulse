package com.force.pulse.validators.customValidators.implementations;

import java.time.LocalDate;

import com.force.pulse.validators.customValidators.IsMinorAge;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class AgeValidator implements ConstraintValidator<IsMinorAge, LocalDate> {

    @Override
    public boolean isValid(LocalDate dob,
            ConstraintValidatorContext context) {

        if (dob == null) {
            return true;
        }

        LocalDate today = LocalDate.now();

        if (dob.isAfter(today)) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                    "Date of birth cannot be in the future").addConstraintViolation();

            return false;
        }

        if (!dob.isBefore(today.minusYears(5))) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                    "Age must be greater than 5 years").addConstraintViolation();

            return false;
        }

        return true;
    }
}