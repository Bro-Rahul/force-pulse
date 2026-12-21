package com.force.pulse.users.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class EditUserProfileRequest {

    private String username;

    private String guardianContact;

    private String phoneNumber;

    private EditLocationDetailsRequest locationDetail;

}
