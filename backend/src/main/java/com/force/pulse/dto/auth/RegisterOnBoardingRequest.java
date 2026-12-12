package com.force.pulse.dto.auth;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterOnBoardingRequest {
    @Valid
    private PlayerInfo personalDetail;

    @Valid
    private LocationDetail locationDetail;

    @Valid
    private List<PlayerSportsRoles> playerSportsRoles;

    @Data
    public static class PlayerInfo {
        @NotBlank
        private String username;

        @NotBlank
        private LocalDateTime dateTime;

        @NotBlank
        private String gender;

    }

    @Data
    public static class LocationDetail {
        @NotBlank
        private String city;

        @NotBlank
        private String state;

        @NotBlank
        private String pincode;

        @NotBlank
        private String emergencyContact;
    }

    @Data
    public static class PlayerSportsRoles {
        @NotBlank
        private Set<String> sportsRoles;
    }
}
