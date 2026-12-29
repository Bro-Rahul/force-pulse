import z from "zod";
import { EVENT_TYPES, GOAL_TECHNIQUES, PERIOD_LABELS, SCORING_METHODS, type EventTypeKey } from "@/features/tournaments/constants/football";

const keysOf = <T extends object>(options: T) => Object.keys(options) as [keyof T & string, ...(keyof T & string)[]];

const minuteText = (max: number) =>
  z.string().refine((value) => value === "" || (/^\d{1,3}$/.test(value) && Number(value) <= max), `Enter 0 to ${max}`);

/**
 * Something that happened in a football match. Selects hold ids as text: "" until chosen, "none" for nobody.
 * For a substitution, `playerId` comes off and `relatedPlayerId` comes on.
 */
export const matchEventValidator = z
  .object({
    type: z.enum(keysOf(EVENT_TYPES) as [EventTypeKey, ...EventTypeKey[]]),
    /** The team of the player who did it, also for an own goal. */
    teamId: z.number(),
    playerId: z.string(),
    relatedPlayerId: z.string(),
    scoringMethod: z.enum(keysOf(SCORING_METHODS)),
    goalTechnique: z.enum(keysOf(GOAL_TECHNIQUES)),
    reason: z.string().max(100),
    period: z.enum(keysOf(PERIOD_LABELS)),
    /** Empty for the clock's. */
    minute: minuteText(150),
    additionalMinute: minuteText(60),
  })
  .superRefine(({ type, playerId, relatedPlayerId }, context) => {
    const add = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    if (playerId === "") add("playerId", type === "GOAL" ? "Choose who scored, or that you don't know" : "Choose a player");
    if (type === "SUBSTITUTION" && relatedPlayerId === "") add("relatedPlayerId", "Choose a player");
    if ((type === "SUBSTITUTION" || type === "GOAL") && Number(playerId) && playerId === relatedPlayerId) {
      add("relatedPlayerId", "Choose a different player");
    }
  });

export type MatchEventValidatorType = z.infer<typeof matchEventValidator>;
