package com.force.pulse.dto.profile;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class EditLocationDetailsRequest {

    @NotBlank
    private String city;

    @NotBlank
    private String pincode;

    @NotBlank
    private String state;
}
