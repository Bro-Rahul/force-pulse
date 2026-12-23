package com.force.pulse.sportsRoles.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SportsRoleDTO {

    /** Read-only: filled when listing, ignored when creating. */
    public Long id;

    @NotBlank
    public String name;

    /** Parent name. Used when creating a role; null for a top-level sport. */
    public String parent;

    /** The parent's id (names can repeat across sports, ids can't). When creating, it is used instead of parent. */
    public Long parentId;
}
