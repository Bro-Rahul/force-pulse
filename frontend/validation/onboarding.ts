import { z } from "zod";
import { GENDER_VALUES, ONBOARDING_ERRORS as E, PLAYER_AGE } from "@/constants/onboarding";

/** Zod schemas for the three onboarding steps. The messages appear under each field. */

/** Whole years between `date` and today. */
function ageInYears(date: Date) {
  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const beforeBirthday =
    today.getMonth() < date.getMonth() ||
    (today.getMonth() === date.getMonth() && today.getDate() < date.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** Letters, spaces and . ' - (place names like "St. Thomas" or "Jammu-Kashmir"). */
const PLACE_NAME = /^[\p{L} .'-]+$/u;

export const personalInfoSchema = z.object({
  username: z.string().trim().min(1, E.nameRequired).min(2, E.nameTooShort).max(50, E.nameTooLong),
  dateOfBirth: z
    .string()
    .min(1, E.dobRequired)
    .refine((value) => !Number.isNaN(Date.parse(value)), E.dobInvalid)
    .refine((value) => new Date(value) <= new Date(), E.dobFuture)
    .refine((value) => ageInYears(new Date(value)) >= PLAYER_AGE.min, E.dobTooYoung)
    .refine((value) => ageInYears(new Date(value)) <= PLAYER_AGE.max, E.dobTooOld),
  // `null` while nothing is selected; the custom error replaces zod's "invalid option" text.
  gender: z.enum(GENDER_VALUES, { error: E.genderRequired }).nullable().refine((value) => value !== null, E.genderRequired),
});

export const locationContactSchema = z.object({
  city: z.string().trim().min(1, E.cityRequired).regex(PLACE_NAME, E.cityInvalid),
  state: z.string().trim().min(1, E.stateRequired).regex(PLACE_NAME, E.stateInvalid),
  pincode: z.string().trim().min(1, E.pincodeRequired).regex(/^[1-9][0-9]{5}$/, E.pincodeInvalid),
  guardianContact: z
    .string()
    .trim()
    .min(1, E.guardianRequired)
    // Accept "+91 98204 51290", "098204-51290", "9820451290"…; the stored value is the 10 digits.
    .transform((value) => value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""))
    .pipe(z.string().regex(/^[6-9][0-9]{9}$/, E.guardianInvalid)),
});

export const sportsRolesSchema = z.object({
  /** Picked roles per sport slug, e.g. { cricket: ["Batsman"] }. */
  roles: z
    .record(z.string(), z.array(z.string()))
    .refine((roles) => Object.values(roles).some((list) => list.length > 0), E.rolesRequired),
});

export type PersonalInfoInput = z.input<typeof personalInfoSchema>;
export type PersonalInfoValues = z.output<typeof personalInfoSchema>;
export type LocationContactInput = z.input<typeof locationContactSchema>;
export type LocationContactValues = z.output<typeof locationContactSchema>;
export type SportsRolesValues = z.output<typeof sportsRolesSchema>;
