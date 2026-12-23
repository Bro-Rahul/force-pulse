package com.force.pulse.tournamentAccess.dto;

import com.force.pulse.tournamentAccess.model.TournamentPermission;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Names the person by account id or by the email they sign in with; the id wins if both are sent. */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class AddUserToManagerTournamentRequest {

    private Long userId;

    @Email(message = "Enter a valid email address")
    private String email;

    @NotNull
    private TournamentPermission permission;
}
