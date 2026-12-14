package com.force.pulse.dto.auth;

import java.util.Date;
import java.util.List;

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

    /** Ids from GET /sports-roles: the picked sports and every picked role / sub-role. */
    @NotEmpty(message = "Select at least one sport and playing role")
    private List<@NotNull Long> playerSportsRolesIds;

    @Data
    public static class PlayerInfo {
        @NotBlank
        private String username;

        // @NotBlank only works on strings; on a Date it fails every request.
        @NotNull
        private Date dateOfBirth;

        @NotBlank
        private String gender;

    }

    /** Field names match Users so OnBoardingMapper copies them as-is. */
    @Data
    public static class LocationDetail {
        @NotBlank
        private String city;

        @NotBlank
        private String state;

        @NotBlank
        private String pincode;

        @NotBlank
        private String phoneNumber;

        /** Required by the frontend only for players under 18. */
        private String guardianContact;
    }
}
