import { Feather, Goal, Swords, Trophy, Volleyball, type LucideIcon } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { LocationAndContactValidatorType, PersonalInfoValidatorType } from "@/features/onboarding/validators/onboardingValidators";

export const ONBOARDING_STEPS = [
  { id: 1, label: "Personal info", href: ROUTES.onboarding.personalInfo },
  { id: 2, label: "Location & contact", href: ROUTES.onboarding.locationContact },
  { id: 3, label: "Sports & roles", href: ROUTES.onboarding.sportsRoles },
] as const;

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number]["id"];

export const GENDER_OPTIONS = ["Male", "Female", "Other"] as const;

export type SportKey = "cricket" | "football" | "badminton" | "kabaddi" | "volleyball";

export const ONBOARDING_SPORTS: { key: SportKey; label: string; icon: LucideIcon; roles: string[] }[] = [
  { key: "cricket", label: "Cricket", icon: Trophy, roles: ["Batsman", "Bowler", "All-Rounder", "Wicketkeeper"] },
  { key: "football", label: "Football", icon: Goal, roles: ["Striker", "Midfielder", "Defender", "Goalkeeper"] },
  { key: "badminton", label: "Badminton", icon: Feather, roles: ["Singles", "Doubles", "Mixed Doubles"] },
  { key: "kabaddi", label: "Kabaddi", icon: Swords, roles: ["Raider", "Defender", "All-Rounder"] },
  { key: "volleyball", label: "Volleyball", icon: Volleyball, roles: ["Setter", "Spiker", "Libero", "Blocker"] },
];

export const initialPersonalDetails: PersonalInfoValidatorType = {
  dateOfBirth: new Date(),
  gender: "",
  username: "",
};

export const initialLocationDetails: LocationAndContactValidatorType = {
  city: "",
  state: "",
  contact: "",
  guardianContact: "",
  pinCode: "",
  minor: false
}
