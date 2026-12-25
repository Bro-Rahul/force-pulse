import z from "zod";
import { FORMAT_LABELS, PERMISSIONS } from "@/features/tournaments/constants/tournaments";
import { MAX_EXTRA_DETAILS } from "@/features/organise/constants/organise";
import { todayInIndia } from "@/features/tournaments/services/tournaments.service";
import {
  emailField,
  keyOf,
  optionalImageField,
  optionalText,
  requiredText,
  sportField,
  wholeNumberError,
  wholeNumberField,
} from "@/common/validators/fieldValidators";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A row left completely empty is fine; the service drops it. */
const extraDetail = z
  .object({ key: optionalText(60), value: optionalText(200) })
  .superRefine(({ key, value }, ctx) => {
    if (value && !key) ctx.addIssue({ code: "custom", path: ["key"], message: "Enter a name for this detail" });
    if (key && !value) ctx.addIssue({ code: "custom", path: ["value"], message: "Enter a value" });
  });

const detailsShape = {
  bannerImage: optionalImageField,
  logoImage: optionalImageField,
  name: requiredText("Enter a tournament name", 100),
  city: requiredText("Enter the city"),
  venue: requiredText("Enter the venue"),
  /** ISO dates, as date inputs give them: "2027-01-15". */
  startDate: z.string().regex(ISO_DATE, "Choose a start date"),
  endDate: z.string().regex(ISO_DATE, "Choose an end date"),
  description: z.string().trim(),
  gameRules: z.string().trim(),
  termsAndConditions: z.string().trim(),
};

const sportShape = {
  sport: sportField,
  format: keyOf(FORMAT_LABELS, "Choose a format"),
  totalTeams: wholeNumberField(2, 256),
  /** Cricket only. */
  cricketFormate: z.string(),
  overs: z.string().trim(),
  /** Football only. */
  teamVariation: z.string(),
  matchDuration: z.string().trim(),
  extraDetails: z.array(extraDetail).max(MAX_EXTRA_DETAILS, `Add up to ${MAX_EXTRA_DETAILS} details`),
};

type Dates = { startDate: string; endDate: string };
type SportValues = z.infer<z.ZodObject<typeof sportShape>>;

function checkDates({ startDate, endDate }: Dates, ctx: z.RefinementCtx) {
  if (ISO_DATE.test(startDate) && ISO_DATE.test(endDate) && endDate < startDate) {
    ctx.addIssue({ code: "custom", path: ["endDate"], message: "End date can't be before the start date" });
  }
}

/** Cricket and football need match details too. */
function checkMatch(values: SportValues, ctx: z.RefinementCtx) {
  const add = (path: keyof SportValues, message: string | undefined) => {
    if (message) ctx.addIssue({ code: "custom", path: [path], message });
  };
  if (values.sport === "CRICKET") {
    add("cricketFormate", values.cricketFormate ? undefined : "Choose a match type");
    add("overs", wholeNumberError(values.overs, 1, 100));
  } else if (values.sport === "FOOTBALL") {
    add("teamVariation", values.teamVariation ? undefined : "Choose a team size");
    add("matchDuration", wholeNumberError(values.matchDuration, 1, 180));
  }
}

export const createTournamentValidator = z
  .object({
    ...detailsShape,
    ...sportShape,
    /** Empty to have it made from the name. */
    slug: optionalText(100).refine(
      (value) => !value || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value),
      "Use lowercase letters, numbers and single hyphens",
    ),
    facilities: z.array(z.string()),
    facilityNotes: optionalText(500),
  })
  .superRefine((values, ctx) => {
    checkDates(values, ctx);
    checkMatch(values, ctx);
    if (ISO_DATE.test(values.startDate) && values.startDate < todayInIndia()) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "Choose today or a later date" });
    }
  });

/** Dates may be in the past here, so a tournament that has started can still be edited. */
export const editTournamentValidator = z.object(detailsShape).superRefine(checkDates);

export const sportDetailValidator = z.object(sportShape).superRefine(checkMatch);

export const addManagerValidator = z.object({
  email: emailField,
  permission: keyOf(PERMISSIONS, "Choose what they can do"),
});

export type CreateTournamentValidatorType = z.infer<typeof createTournamentValidator>;
export type EditTournamentValidatorType = z.infer<typeof editTournamentValidator>;
export type SportDetailValidatorType = z.infer<typeof sportDetailValidator>;
export type AddManagerValidatorType = z.infer<typeof addManagerValidator>;
