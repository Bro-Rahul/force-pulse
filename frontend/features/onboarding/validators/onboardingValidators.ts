import z from "zod"
import { indianMobileRegex } from "@/common/validators/fieldValidators"

export const personalInfoValidator = z.object({
    username: z.string().trim().min(1, "Username should not be empty"),
    dateOfBirth: z.date({ error: "Date of birth is required" }),
    gender: z.string().min(1, "Gender is required")
}).refine(
    ({ dateOfBirth }) => {
        const today = new Date();
        const minimumDate = new Date(
            today.getFullYear() - 5,
            today.getMonth(),
            today.getDate()
        );

        return dateOfBirth <= minimumDate;
    },
    {
        error: "You must be at least 5 years old",
        path: ["dateOfBirth"]
    }
);

export const locationAndContactValidator = z.object({
    city: z.string().trim().min(1, "City is required"),
    state: z.string().trim().min(1, "State is required"),
    pinCode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"),

    contact: z.string()
        .trim()
        .regex(indianMobileRegex, "Enter a valid Indian mobile number"),

    guardianContact: z.string(),

    minor: z.boolean()
}).refine(
    ({ minor, guardianContact }) =>
        !minor || indianMobileRegex.test(guardianContact.trim()),
    {
        error: "Enter a valid guardian mobile number",
        path: ["guardianContact"]
    }
);

/** One entry per sport the player picked roles in: the sport's id and the ids of its picked roles / sub-roles. */
export const sportAndRolesValidator = z.array(z.object({
    sportId: z.number(),
    roles: z.array(z.number()).min(1)
})).min(1, { error: "Select at least one sport and playing role" });

/** react-hook-form needs an object at the root, so the list lives under `sports`. */
export const sportsAndRolesFormValidator = z.object({
    sports: sportAndRolesValidator
});

export type PersonalInfoValidatorType = z.infer<typeof personalInfoValidator>
export type LocationAndContactValidatorType = z.infer<typeof locationAndContactValidator>
export type SportsAndRolesValidatorType = z.infer<typeof sportAndRolesValidator>
export type SportsAndRolesFormValidatorType = z.infer<typeof sportsAndRolesFormValidator>