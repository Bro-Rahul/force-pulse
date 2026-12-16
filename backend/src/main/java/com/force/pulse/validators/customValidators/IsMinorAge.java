package com.force.pulse.validators.customValidators;

import java.lang.annotation.Documented;
import java.lang.annotation.Target;

import com.force.pulse.validators.customValidators.implementations.AgeValidator;

import java.lang.annotation.ElementType;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

@Documented
@Constraint(validatedBy = AgeValidator.class)
@Target({
        ElementType.FIELD,
        ElementType.PARAMETER,
        ElementType.ANNOTATION_TYPE
})
@Retention(RetentionPolicy.RUNTIME)
public @interface IsMinorAge {

    String message() default "Age must be greater than 5 years";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}