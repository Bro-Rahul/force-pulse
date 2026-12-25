import z from "zod";
import { optionalImageField, optionalText, requiredText } from "@/common/validators/fieldValidators";
import { invitePlayerValidator } from "@/features/teams/validators/teamValidators";

/** A team's details in one tournament: used to make one and to edit it. */
export const tournamentTeamValidator = z.object({
  teamBanner: optionalImageField,
  name: requiredText("Enter a team name", 60),
  address: optionalText(200),
  teamBio: optionalText(250),
});

export type TournamentTeamValidatorType = z.infer<typeof tournamentTeamValidator>;

/** `roleId` is "" until a playing role is chosen, which is optional. */
export const lineUpPlayerValidator = invitePlayerValidator.extend({ roleId: z.string() });

export type LineUpPlayerValidatorType = z.infer<typeof lineUpPlayerValidator>;
