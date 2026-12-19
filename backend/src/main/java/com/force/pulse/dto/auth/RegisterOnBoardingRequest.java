package com.force.pulse.dto.auth;

import java.time.LocalDate;
import java.util.List;

import com.force.pulse.constants.UserGender;
import com.force.pulse.validators.customValidators.IsMinorAge;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RegisterOnBoardingRequest {
    @Valid
    @NotNull
    private PlayerInfo personalDetail;

    @Valid
    @NotNull
    private LocationDetail locationDetail;

    @NotEmpty(message = "Select at least one sport and playing role")
    private List<@NotNull Long> playerSportsRolesIds;

    @Data
    public static class PlayerInfo {
        @NotBlank
        private String username;

        @NotNull
        @IsMinorAge
        private LocalDate dateOfBirth;

        @NotBlank
        private UserGender gender;

    }

    /** Field names match Users so OnBoardingMapper copies them as-is. */
    @Data
    public static class LocationDetail {
        @NotBlank
        private String city;

        @NotBlank
        private String state;

        @NotBlank
        private String pinCode;

        @NotBlank
        private String phoneNumber;

        /** Required by the frontend only for players under 18. */
        private String guardianContact;
    }
}
