import { redirect } from "next/navigation";
import { ROUTES } from "@/common/constants/routes";

export default function OnboardingPage() {
  redirect(ROUTES.onboarding.personalInfo);
}
