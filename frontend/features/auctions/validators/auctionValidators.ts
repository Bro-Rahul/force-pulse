import z from "zod";
import { MAX_BID_STEPS, MAX_PLAYER_FIELDS } from "@/features/auctions/constants/auctions";
import { parseRupees } from "@/common/services/money.service";
import {
  moneyField,
  optionalImageField,
  optionalMoneyField,
  optionalText,
  requiredText,
  sportField,
  wholeNumberField,
} from "@/common/validators/fieldValidators";

/** Name and rules, used to create an auction and to change it. */
export const auctionValidator = z
  .object({
    name: requiredText("Enter a name", 100),
    sport: sportField,
    /** A tournament's id, or "none". */
    tournamentId: z.string(),
    purse: moneyField,
    basePrice: moneyField,
    minPlayers: wholeNumberField(1, 100),
    maxPlayers: wholeNumberField(1, 100),
    rtmCards: wholeNumberField(0, 20),
    /** The first step always starts from 0, so its `from` isn't checked. */
    bidSteps: z
      .array(z.object({ from: z.string().trim(), step: moneyField }))
      .min(1, "Add at least one bid step")
      .max(MAX_BID_STEPS, `Use ${MAX_BID_STEPS} steps or fewer`),
  })
  .superRefine(({ minPlayers, maxPlayers, bidSteps }, ctx) => {
    if (Number(maxPlayers) < Number(minPlayers)) {
      ctx.addIssue({ code: "custom", path: ["maxPlayers"], message: "This can't be below the minimum" });
    }
    bidSteps.forEach(({ from }, index) => {
      if (index > 0 && parseRupees(from) === null) {
        ctx.addIssue({ code: "custom", path: ["bidSteps", index, "from"], message: "Enter a whole amount in rupees" });
      }
    });
  });

export const auctionTeamValidator = z.object({
  name: requiredText("Enter a team name", 60),
  shortCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{2,5}$/, "Use 2 to 5 letters or numbers"),
  logo: optionalImageField,
});

export const auctionPlayerValidator = z.object({
  name: requiredText("Enter the player's name", 100),
  /** An id, or "none". */
  categoryId: z.string(),
  role: optionalText(50),
  /** Empty uses the category's price, or else the auction's lowest. */
  basePrice: optionalMoneyField,
  /** An id, or "none". */
  previousTeamId: z.string(),
  /** Values by player field key. */
  details: z.record(z.string(), optionalText(40)),
  photo: optionalImageField,
});

export const auctionCategoryValidator = z.object({
  name: requiredText("Enter a category name", 50),
  basePrice: moneyField,
});

export const playerFieldsValidator = z.object({
  fields: z
    .array(
      z.object({
        /** Null until the field is saved. */
        key: z.string().nullable(),
        label: requiredText("Give this field a name", 30),
        onHost: z.boolean(),
        onLive: z.boolean(),
      }),
    )
    .max(MAX_PLAYER_FIELDS, `Use ${MAX_PLAYER_FIELDS} fields or fewer`),
});

export type AuctionValidatorType = z.infer<typeof auctionValidator>;
export type AuctionTeamValidatorType = z.infer<typeof auctionTeamValidator>;
export type AuctionPlayerValidatorType = z.infer<typeof auctionPlayerValidator>;
export type AuctionCategoryValidatorType = z.infer<typeof auctionCategoryValidator>;
export type PlayerFieldsValidatorType = z.infer<typeof playerFieldsValidator>;
