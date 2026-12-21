package com.force.pulse.validators.teamsValidators;

import java.time.LocalDate;
import org.springframework.stereotype.Component;

import com.force.pulse.constants.UserGender;
import com.force.pulse.constants.tournament.AgeFormat;
import com.force.pulse.constants.tournament.GenderFormat;
import com.force.pulse.dto.teams.tournamentRegisteration.TeamRegisterationRequest;
import com.force.pulse.exceptions.tournamentCategory.exceptions.TournamentCategoryRulesViolationException;
import com.force.pulse.models.tournaments.TournamentCategory;

@Component
public class TeamRegisterationValidator {
    private boolean checkAgeValue(LocalDate dateOfBirth, int age) {
        return !dateOfBirth.isAfter(LocalDate.now().minusYears(age));
    }

    private boolean validateGenderFormate(TeamRegisterationRequest request, GenderFormat genderFormat) {
        switch (genderFormat) {
            case MIXED:
                return true;
            case MEN:
                return request.getPlayersList().stream()
                        .anyMatch(item -> !item.getGender().equals(UserGender.MALE));
            case WOMEN:
                return request.getPlayersList().stream()
                        .anyMatch(item -> !item.getGender().equals(UserGender.FEMALE));
            default:
                return false;
        }
    }

    private boolean validateAgeFormate(
            TeamRegisterationRequest request,
            AgeFormat ageFormat) {

        return switch (ageFormat) {
            case OPEN_FOR_ALL -> true;

            case EIGHTEEN_PLUS ->
                request.getPlayersList().stream()
                        .allMatch(player -> checkAgeValue(player.getDateOfBirth(), 18));

            case UNDER_18 ->
                request.getPlayersList().stream()
                        .allMatch(player -> !checkAgeValue(player.getDateOfBirth(), 18));

            case UNDER_19 ->
                request.getPlayersList().stream()
                        .allMatch(player -> !checkAgeValue(player.getDateOfBirth(), 19));
        };
    }

    public boolean validateTeamSize(int minSize, int maxSize, int teamSize) {
        return (minSize <= teamSize) && (teamSize <= maxSize);
    }

    public void validateTeamRegisterationForTournamentCategory(
            TournamentCategory tournamentCategory,
            TeamRegisterationRequest teamRequest) {

        boolean genderFormateCheckPass = validateGenderFormate(teamRequest, tournamentCategory.getGenderFormat());
        if (!genderFormateCheckPass)
            throw new TournamentCategoryRulesViolationException(
                    "Tournament Category Rules Violation: " + tournamentCategory.getGenderFormat().name()
                            + " category all player should have to pass to enroll");
        boolean ageFormateCheckPass = validateAgeFormate(teamRequest, tournamentCategory.getAgeFormat());
        if (!ageFormateCheckPass)
            throw new TournamentCategoryRulesViolationException(
                    "Tournament Category Rules Violation: " + tournamentCategory.getAgeFormat().name()
                            + " category all player should have to pass to enroll");

        int minSize = tournamentCategory.getPlayersPerTeam();
        int maxSize = tournamentCategory.getPlayersPerTeam() + tournamentCategory.getSubstitutesAllow();
        boolean teamSizeCheckPass = validateTeamSize(minSize, maxSize, teamRequest.getPlayersList().size());
        if (!teamSizeCheckPass) {
            throw new TournamentCategoryRulesViolationException(
                    String.format(
                            "Tournament Category demands total %d player as mandatory and %d member as substitude (optional) player ",
                            minSize, tournamentCategory.getSubstitutesAllow()));
        }

    }

}
