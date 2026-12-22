package com.force.pulse.tournamentTeam.validator;

import java.time.LocalDate;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.force.pulse.tournamentCategory.exception.TournamentCategoryRulesViolationException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;
import com.force.pulse.users.model.UserGender;
import com.force.pulse.users.model.Users;

/**
 * Checks a line-up against the category's team size, gender and age rules. Players without an account
 * count towards the size, but have no gender or date of birth to check: the organiser sees who they are.
 */
@Component
public class TournamentTeamValidator {

    public void validateLineUp(TournamentCategory category, List<Users> players, int withoutAccount) {
        int size = players.size() + withoutAccount;
        int minSize = category.getPlayersPerTeam();
        int maxSize = minSize + (category.getSubstitutesAllow() == null ? 0 : category.getSubstitutesAllow());
        if (size < minSize || size > maxSize) {
            String allowed = minSize == maxSize ? "exactly " + minSize : "from " + minSize + " to " + maxSize;
            throw new TournamentCategoryRulesViolationException(
                    "Choose " + allowed + " players for this category. You chose " + size + ".");
        }

        switch (category.getGenderFormat()) {
            case MIXED -> {
            }
            case MEN -> check(players, player -> player.getGender() == UserGender.MALE,
                    "This category is for men. These players can't enter: ");
            case WOMEN -> check(players, player -> player.getGender() == UserGender.FEMALE,
                    "This category is for women. These players can't enter: ");
        }

        switch (category.getAgeFormat()) {
            case OPEN_FOR_ALL -> {
            }
            case EIGHTEEN_PLUS -> checkAge(players, birth -> hasTurned(birth, 18),
                    "Players must be 18 or over. These players can't enter: ");
            case UNDER_18 -> checkAge(players, birth -> !hasTurned(birth, 18),
                    "Players must be under 18. These players can't enter: ");
            case UNDER_19 -> checkAge(players, birth -> !hasTurned(birth, 19),
                    "Players must be under 19. These players can't enter: ");
        }
    }

    private void checkAge(List<Users> players, Predicate<LocalDate> allowed, String message) {
        check(players, player -> player.getDateOfBirth() != null,
                "These players need to add their date of birth first: ");
        check(players, player -> allowed.test(player.getDateOfBirth()), message);
    }

    private void check(List<Users> players, Predicate<Users> allowed, String message) {
        String names = players.stream().filter(allowed.negate()).map(Users::getUsername)
                .collect(Collectors.joining(", "));
        if (!names.isEmpty())
            throw new TournamentCategoryRulesViolationException(message + names + ".");
    }

    private boolean hasTurned(LocalDate dateOfBirth, int age) {
        return !dateOfBirth.isAfter(LocalDate.now().minusYears(age));
    }
}
