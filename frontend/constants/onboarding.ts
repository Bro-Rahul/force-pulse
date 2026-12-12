import type { SportSlug } from "@/types/tournament";
import { ROUTES } from "./routes";

/** The three onboarding steps, in order. Each one is its own route under app/(auth)/onboarding. */
export const ONBOARDING_STEPS = [
  { number: 1, label: "Personal info", href: ROUTES.ONBOARDING.PERSONAL_INFO },
  { number: 2, label: "Location & contact", href: ROUTES.ONBOARDING.LOCATION_CONTACT },
  { number: 3, label: "Sports & roles", href: ROUTES.ONBOARDING.SPORTS_ROLES },
] as const;

export const ONBOARDING_TOTAL_STEPS = ONBOARDING_STEPS.length;

/** Copy shared by the onboarding layout (header, intro, footer). */
export const ONBOARDING_COPY = {
  metaTitle: "Complete your profile — Force Pulse",
  headerSubtitle: "First-Time Player Setup",
  badge: "One-time onboarding · New account",
  title: "Welcome to Force Pulse! Let’s build your player profile.",
  description:
    "Complete these three quick steps once so organisers can verify your identity and place you in the right tournament & auction pools.",
  stepsNavLabel: "Onboarding steps",
  stepPrefix: "Step",
  stepDone: "Completed",
  stepOf: (step: number) => `Step ${step} of ${ONBOARDING_TOTAL_STEPS}`,
  back: "Back",
  submitError: "We couldn't save this step. Please try again.",
} as const;

export const ONBOARDING_PERSONAL_COPY = {
  title: "Personal & Account Details",
  description: "Your Google account is linked; confirm your display name and gender",
  roleTag: "PLAYER",
  googleAccount: "Google Account",
  verified: "Verified via Google",
  nameLabel: "Full Name / Username *",
  namePlaceholder: "Enter your player name",
  dobLabel: "Date of Birth *",
  genderLabel: "Gender *",
  genderPlaceholder: "Select gender",
  next: "Continue to location",
} as const;

/** Gender values the form submits. */
export const GENDER_VALUES = ["MALE", "FEMALE", "OTHER"] as const;
export type Gender = (typeof GENDER_VALUES)[number];

const GENDER_LABELS: Record<Gender, string> = { MALE: "Male", FEMALE: "Female", OTHER: "Other" };

/** Items for the gender select: `value` is submitted, `label` is shown. */
export const GENDER_ITEMS = GENDER_VALUES.map((value) => ({ value, label: GENDER_LABELS[value] }));

export const ONBOARDING_LOCATION_COPY = {
  title: "Location & Guardian Contact",
  description:
    "Helps match you with nearby city leagues and provides an emergency match-day contact",
  cityLabel: "City *",
  cityPlaceholder: "e.g. Mumbai",
  stateLabel: "State *",
  statePlaceholder: "e.g. Maharashtra",
  pincodeLabel: "Pincode *",
  pincodePlaceholder: "e.g. 400090",
  guardianLabel: "Guardian / Emergency Contact Number *",
  guardianPlaceholder: "+91 98204 51290",
  guardianHint: "Only shared with tournament organisers on match day",
  next: "Continue to sports roles",
} as const;

export const ONBOARDING_SPORTS_COPY = {
  title: "Select Your Sports & Playing Roles",
  description: "Choose one or more sports and your preferred roles for player auctions",
  chooseSport: "1. Choose sport",
  chooseRoles: (sport: string) => `2. Select playing roles for ${sport}`,
  summary: (roles: number, sports: number) =>
    `${roles} ${roles === 1 ? "role" : "roles"} selected across ${sports} ${sports === 1 ? "sport" : "sports"}`,
  editLater: "You can edit these anytime in your profile",
  submit: "Complete profile & continue",
} as const;

/** Playing roles a player can pick for each sport. */
export const SPORT_ROLES: Record<SportSlug, readonly string[]> = {
  cricket: ["Batsman", "Bowler", "All-Rounder", "Wicketkeeper"],
  football: ["Striker", "Midfielder", "Defender", "Goalkeeper"],
  badminton: ["Singles", "Doubles", "Mixed Doubles"],
  kabaddi: ["Raider", "Defender", "All-Rounder"],
  volleyball: ["Setter", "Spiker", "Libero", "Blocker"],
};

/** Age limits for the date of birth check. */
export const PLAYER_AGE = { min: 5, max: 100 } as const;

/** Inline error messages shown under onboarding fields. */
export const ONBOARDING_ERRORS = {
  nameRequired: "Enter your full name",
  nameTooShort: "Name must be at least 2 characters",
  nameTooLong: "Name can be at most 50 characters",
  dobRequired: "Enter your date of birth",
  dobInvalid: "Enter a valid date",
  dobFuture: "Date of birth can't be in the future",
  dobTooYoung: `You must be at least ${PLAYER_AGE.min} years old`,
  dobTooOld: `Check the year: age can't be more than ${PLAYER_AGE.max}`,
  genderRequired: "Select your gender",
  cityRequired: "Enter your city",
  cityInvalid: "City can only contain letters, spaces and . ' -",
  stateRequired: "Enter your state",
  stateInvalid: "State can only contain letters, spaces and . ' -",
  pincodeRequired: "Enter your pincode",
  pincodeInvalid: "Enter a valid 6-digit pincode",
  guardianRequired: "Enter a guardian or emergency contact number",
  guardianInvalid: "Enter a valid 10-digit Indian mobile number",
  rolesRequired: "Select at least one playing role",
} as const;
