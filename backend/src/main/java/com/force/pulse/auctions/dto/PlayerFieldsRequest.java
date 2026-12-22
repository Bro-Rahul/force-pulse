package com.force.pulse.auctions.dto;

import java.util.List;

import com.force.pulse.auctions.model.PlayerField;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PlayerFieldsRequest(@NotNull @Size(max = 20) @Valid List<@NotNull PlayerField> fields) {
}
