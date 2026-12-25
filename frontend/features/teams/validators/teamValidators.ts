import z from "zod";
import {
  indianMobileRegex,
  optionalImageField,
  optionalText,
  requiredText,
  sportField,
} from "@/common/validators/fieldValidators";

/** Used to create a team and to edit it. */
export const teamValidator = z.object({
  teamBanner: optionalImageField,
  name: requiredText("Enter a team name", 60),
  sport: sportField,
  address: optionalText(200),
  teamBio: optionalText(250),
});

export const invitePlayerValidator = z.object({
  name: requiredText("Enter the player's name", 100),
  phoneNumber: z
    .string()
    .trim()
    .refine((value) => indianMobileRegex.test(value.replace(/[\s-]/g, "")), "Enter a valid Indian mobile number"),
});

export type TeamValidatorType = z.infer<typeof teamValidator>;
export type InvitePlayerValidatorType = z.infer<typeof invitePlayerValidator>;
