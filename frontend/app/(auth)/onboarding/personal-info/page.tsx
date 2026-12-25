import type { Metadata } from "next";
import { OnboardingStepper } from "@/features/onboarding/components/OnboardingStepper";
import { PersonalInfoStep } from "@/features/onboarding/components/personal-info/PersonalInfoStep";

export const metadata: Metadata = {
  title: "Personal info · Onboarding · Force Pulse",
};

export default function PersonalInfoPage() {
  return (
    <>
      <OnboardingStepper current={1} />
      <PersonalInfoStep />
    </>
  );
}
