package com.force.pulse.tournamentTeam.validator;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.function.Predicate;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.force.pulse.tournamentCategory.exception.TournamentCategoryRulesViolationException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.tournamentTeam.dto.PlayerRegisterationRequest;
import com.force.pulse.users.model.UserGender;

/** Checks a newly registered team against the category's team size, gender and age rules. */
@Component
public class TeamRegisterationValidator {

    /**
     * `differentGender` and `differentBirthDate` are the emails of players whose account says something else
     * than the form did. The players already carry the account's values, so the error has to explain that.
     */
    public void validateTeamRegisterationForTournamentCategory(TournamentCategory category,
            List<PlayerRegisterationRequest> players, Set<String> differentGender, Set<String> differentBirthDate) {
        checkTeamSize(category, players.size());

        Set<String> emails = new HashSet<>();
        check(players, player -> emails.add(player.getEmail()), "Each player needs their own email address. Repeated for: ",
                Set.of(), "");

        switch (category.getGenderFormat()) {
            case MIXED -> {
            }
            case MEN -> check(players, player -> player.getGender() == UserGender.MALE,
                    "This category is for men. These players can't enter: ", differentGender, "gender");
            case WOMEN -> check(players, player -> player.getGender() == UserGender.FEMALE,
                    "This category is for women. These players can't enter: ", differentGender, "gender");
        }
        switch (category.getAgeFormat()) {
            case OPEN_FOR_ALL -> {
            }
            case EIGHTEEN_PLUS -> check(players, player -> hasTurned(player, 18),
                    "Players must be 18 or over. These players can't enter: ", differentBirthDate, "date of birth");
            case UNDER_18 -> check(players, player -> !hasTurned(player, 18),
                    "Players must be under 18. These players can't enter: ", differentBirthDate, "date of birth");
            case UNDER_19 -> check(players, player -> !hasTurned(player, 19),
                    "Players must be under 19. These players can't enter: ", differentBirthDate, "date of birth");
        }
    }

    private void checkTeamSize(TournamentCategory category, int size) {
        int minSize = category.getPlayersPerTeam();
        int maxSize = minSize + (category.getSubstitutesAllow() == null ? 0 : category.getSubstitutesAllow());
        if (size < minSize || size > maxSize) {
            String allowed = minSize == maxSize ? "exactly " + minSize : "from " + minSize + " to " + maxSize;
            throw new TournamentCategoryRulesViolationException(
                    "This category needs " + allowed + " players. You added " + size + ".");
        }
    }

    private void check(List<PlayerRegisterationRequest> players, Predicate<PlayerRegisterationRequest> allowed,
            String message, Set<String> different, String field) {
        List<PlayerRegisterationRequest> refused = players.stream().filter(allowed.negate()).toList();
        if (refused.isEmpty())
            return;
        String error = message + names(refused) + ".";
        List<PlayerRegisterationRequest> corrected = refused.stream()
                .filter(player -> different.contains(player.getEmail())).toList();
        if (!corrected.isEmpty())
            error += " We use the " + field + " saved in a player's account, and it's different from what you entered for: "
                    + names(corrected) + ".";
        throw new TournamentCategoryRulesViolationException(error);
    }

    private String names(List<PlayerRegisterationRequest> players) {
        return players.stream().map(PlayerRegisterationRequest::getUsername).collect(Collectors.joining(", "));
    }

    private boolean hasTurned(PlayerRegisterationRequest player, int age) {
        return !player.getDateOfBirth().isAfter(LocalDate.now().minusYears(age));
    }
}
