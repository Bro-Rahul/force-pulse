import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

/** /onboarding always starts at step 1. */
export default function OnboardingPage() {
  redirect(ROUTES.ONBOARDING.PERSONAL_INFO);
}
