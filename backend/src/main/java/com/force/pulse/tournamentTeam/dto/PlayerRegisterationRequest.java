package com.force.pulse.tournamentTeam.dto;

import java.time.LocalDate;

import com.force.pulse.users.model.UserGender;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlayerRegisterationRequest {

    /** Finds the player's account, or creates one they get when they first sign in with this email. */
    @NotBlank(message = "Enter the player's email address")
    @Email(message = "Enter a valid email address")
    private String email;

    @NotBlank(message = "Enter the player's name")
    @Size(max = 100, message = "Use 100 characters or fewer")
    private String username;

    @NotNull
    private UserGender gender;

    @NotNull
    @Past(message = "Enter a date in the past")
    private LocalDate dateOfBirth;

    private Object playerAdditionalDetails;
}
