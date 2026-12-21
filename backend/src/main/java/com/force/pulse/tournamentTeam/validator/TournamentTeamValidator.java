package com.force.pulse.tournamentTeam.validator;

import java.time.LocalDate;

import org.springframework.stereotype.Component;

import com.force.pulse.users.model.UserGender;
import com.force.pulse.tournamentCategory.model.AgeFormat;
import com.force.pulse.tournamentCategory.model.GenderFormat;
import com.force.pulse.tournamentTeam.dto.TournamentTeamRegisterationRequest;
import com.force.pulse.tournamentCategory.exception.TournamentCategoryRulesViolationException;
import com.force.pulse.tournamentCategory.model.TournamentCategory;

@Component
public class TournamentTeamValidator {

    private boolean checkAgeValue(LocalDate dateOfBirth, int age) {
        return !dateOfBirth.isAfter(LocalDate.now().minusYears(age));
    }

    private boolean validateGenderFormate(TournamentTeamRegisterationRequest request, GenderFormat genderFormat) {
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
            TournamentTeamRegisterationRequest request,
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

    private boolean validateTeamSize(int minSize, int maxSize, int teamSize) {
        return (minSize <= teamSize) && (teamSize <= maxSize);
    }

    public void validateTeamRegisterationForTournamentCategory(
            TournamentCategory tournamentCategory,
            TournamentTeamRegisterationRequest teamRequest) {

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

        if ((teamRequest.getTeamName() == null || teamRequest.getTeamName().isBlank())
                && teamRequest.getTeamId() == null)
            throw new IllegalArgumentException("Please Specify atleast one field Team name or Team Id");

        if (teamRequest.getTeamId() != null && teamRequest.getTeamName() != null)
            throw new IllegalArgumentException("Please Specify atleast one field Team name or Team Id not both");

    }
}
