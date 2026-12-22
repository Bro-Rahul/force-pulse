package com.force.pulse.auctions.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** How the owner wants the three live screens to look. Colours are "#rrggbb". */
public record ScreenLayout(
        @NotNull @Pattern(regexp = COLOUR) String background,
        @NotNull @Pattern(regexp = COLOUR) String accent,
        @NotNull Control control, @NotNull @Valid Host host, @NotNull @Valid Live live) {

    private static final String COLOUR = "^#[0-9a-fA-F]{6}$";

    public static final ScreenLayout DEFAULT = new ScreenLayout("#00341d", "#fdbf4a", new Control(false, true),
            new Host(HostDesign.TEAM_WALL, true, true, true),
            new Live(LiveDesign.LOWER_THIRD, true, true, true, false, false));

    public enum HostDesign {
        /** Player and price, with every team along the bottom. */
        BROADCAST,
        /** Player and price, with a list of teams beside them. */
        TEAM_WALL,
        /** A large photo and the player's details, without the teams. */
        PLAYER_CARD
    }

    public enum LiveDesign {
        LOWER_THIRD, SIDE_CARD, SCORE_BUG, FULL_CARD
    }

    public record Control(boolean queueOnRight, boolean showPurses) {
    }

    public record Host(@NotNull HostDesign design, boolean photo, boolean details, boolean recentBids) {
    }

    /** stamp is the SOLD or UNSOLD animation; purseTicker is a strip of every team's purse along the top. */
    public record Live(@NotNull LiveDesign design, boolean photo, boolean details, boolean stamp,
            boolean purseTicker, boolean greenScreen) {
    }
}
