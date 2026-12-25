import z from "zod"
import { indianMobileRegex } from "@/common/validators/fieldValidators"

export const accountDetailsValidator = z.object({
    username: z.string().trim().min(1, "Username should not be empty"),
    phoneNumber: z.string().trim().regex(indianMobileRegex, "Enter a valid Indian mobile number"),
})

export const locationDetailsValidator = z.object({
    city: z.string().trim().min(1, "City is required"),
    state: z.string().trim().min(1, "State is required"),
    pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"),
})

export const guardianContactValidator = z.object({
    guardianContact: z.string().trim().regex(indianMobileRegex, "Enter a valid guardian mobile number"),
})

export type AccountDetailsValidatorType = z.infer<typeof accountDetailsValidator>
export type LocationDetailsValidatorType = z.infer<typeof locationDetailsValidator>
export type GuardianContactValidatorType = z.infer<typeof guardianContactValidator>
