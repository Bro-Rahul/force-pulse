import z from "zod";
import { optionalText, requiredText } from "@/common/validators/fieldValidators";

/** A round's name, which is unique in its tournament. */
export const roundNameValidator = requiredText("Enter a round name", 100);

/** Selects hold ids as text: "" until chosen, "none" for a knockout place that's still to be decided. */
export const matchValidator = z
  .object({
    stage: z.enum(["LEAGUE", "KNOCKOUT"]),
    teamAId: z.string(),
    teamBId: z.string(),
    /** What a date and time field gives, e.g. "2027-01-15T16:00". Empty until it's decided. */
    startTime: z.string(),
    /** Empty for the tournament's. */
    venue: optionalText(255),
  })
  .superRefine(({ stage, teamAId, teamBId }, context) => {
    const add = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    if (stage === "LEAGUE" && !Number(teamAId)) add("teamAId", "Choose a team");
    if (stage === "LEAGUE" && !Number(teamBId)) add("teamBId", "Choose a team");
    if (Number(teamAId) && teamAId === teamBId) add("teamBId", "Choose a different team");
  });

export type MatchValidatorType = z.infer<typeof matchValidator>;
