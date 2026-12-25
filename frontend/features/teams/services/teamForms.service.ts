import type { TeamDetailsRequestType, TeamDetailType } from "@/features/teams/types/TeamApiTypes";
import type { InvitePlayerValidatorType, TeamValidatorType } from "@/features/teams/validators/teamValidators";

/** Turns the team forms' values into requests, and saved data into form values. */

export const teamFormValues = (team?: TeamDetailType): Partial<TeamValidatorType> => ({
  teamBanner: null,
  name: team?.teamName ?? "",
  sport: team?.sport ?? undefined,
  address: team?.address ?? "",
  teamBio: team?.teamBio ?? "",
});

export const toTeamRequest = ({ name, sport, address, teamBio }: TeamValidatorType): TeamDetailsRequestType => ({
  name,
  sport,
  address,
  teamBio,
});

export const toInviteRequest = ({ name, phoneNumber }: InvitePlayerValidatorType) => ({
  name,
  phoneNumber: phoneNumber.replace(/[\s-]/g, ""),
});
