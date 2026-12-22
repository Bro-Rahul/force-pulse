package com.force.pulse.auctions.model;

import java.util.ArrayList;
import java.util.List;

import com.force.pulse.tournamentCategory.model.AvailableSports;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** An extra detail kept about each player, like Age. A new one has no key until it's saved. */
public record PlayerField(@Pattern(regexp = "^[a-z0-9]{1,20}$") String key,
        @NotBlank @Size(max = 30) String label, boolean onHost, boolean onLive) {

    /** What a new auction starts with. */
    public static List<PlayerField> usual(AvailableSports sport) {
        // The live layout has little room, so only those with a star start on it.
        List<String> labels = switch (sport) {
            case CRICKET -> List.of("Age*", "Batting style", "Bowling style", "Jersey no.", "Matches*", "Won", "Lost", "Runs*",
                    "Batting average", "Strike rate*", "Wickets*", "Economy");
            case FOOTBALL -> List.of("Age*", "Jersey no.", "Matches*", "Won", "Lost", "Goals*", "Assists*",
                    "Clean sheets");
            case BADMINTON -> List.of("Age*", "Matches*", "Won*", "Lost*", "Win %", "Ranking*", "Playing hand");
            case PICKLEBALL -> List.of("Age*", "Matches*", "Won*", "Lost*", "Win %", "Rating*", "Playing hand");
        };
        List<PlayerField> fields = new ArrayList<>();
        for (String label : labels)
            fields.add(new PlayerField("f" + (fields.size() + 1), label.replace("*", ""), true, label.endsWith("*")));
        return fields;
    }
}
