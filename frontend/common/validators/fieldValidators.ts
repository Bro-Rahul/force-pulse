import z from "zod";
import { BANNER_TYPES, MAX_BANNER_BYTES } from "@/common/constants/forms";
import { SPORT_LABELS } from "@/common/constants/sports";
import { parseRupees } from "@/common/services/money.service";

/** Building blocks for the feature validators. They check the text people type; services turn it into requests. */

export const indianMobileRegex = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export const requiredText = (message: string, max = 255) =>
  z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer`);

export const optionalText = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer`);

export const emailField = z
  .string()
  .trim()
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address");

/** One of the keys of a label map. `abort: false` lets checks across fields run while this one is still empty. */
export const keyOf = <T extends object>(labels: T, message: string) =>
  z.custom<Extract<keyof T, string>>((value) => typeof value === "string" && Object.hasOwn(labels, value), {
    error: message,
    abort: false,
  });

export const sportField = keyOf(SPORT_LABELS, "Choose a sport");

/** "12,50,000" or "1250000". */
export const moneyField = z
  .string()
  .trim()
  .refine((value) => parseRupees(value) !== null, "Enter a whole amount in rupees");

export const optionalMoneyField = z
  .string()
  .trim()
  .refine((value) => !value || parseRupees(value) !== null, "Enter a whole amount in rupees");

const isWholeNumber = (value: string, min: number, max: number) =>
  /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;

/** The message to show when `value` isn't a whole number in range, for fields that only sometimes apply. */
export const wholeNumberError = (value: string, min: number, max: number) =>
  isWholeNumber(value.trim(), min, max) ? undefined : `Enter a whole number from ${min} to ${max}`;

export const wholeNumberField = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => isWholeNumber(value, min, max), `Enter a whole number from ${min} to ${max}`);

/** An uploaded image, or null when none was chosen. */
export const optionalImageField = z
  .custom<File>((value) => value instanceof File, "Choose an image")
  .refine((file) => BANNER_TYPES.includes(file.type), { error: "Choose a PNG, JPG or WebP image", abort: true })
  .refine((file) => file.size <= MAX_BANNER_BYTES, "Choose an image of 1 MB or less")
  .nullable();
