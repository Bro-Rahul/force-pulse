package com.force.pulse.teams.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record InvitePlayerRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull @Pattern(regexp = "^(?:\\+91[\\s-]?)?[6-9]\\d{9}$", message = "Enter a valid Indian mobile number") String phoneNumber,
        Long roleId) {
}
