import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

export default function OnboardingPage() {
  redirect(ROUTES.onboarding.personalInfo);
}
