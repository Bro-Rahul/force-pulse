import type { Metadata } from "next";
import { OnboardingStepper } from "@/components/onboarding/OnboardingStepper";
import { PersonalInfoStep } from "@/components/onboarding/PersonalInfoStep";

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
