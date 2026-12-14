import type { Metadata } from "next";
import { LocationContactStep } from "@/components/onboarding/LocationContactStep";
import { OnboardingStepper } from "@/components/onboarding/OnboardingStepper";

export const metadata: Metadata = {
  title: "Location & contact · Onboarding · Force Pulse",
};

export default function LocationContactPage() {
  return (
    <>
      <OnboardingStepper current={2} />
      <LocationContactStep />
    </>
  );
}
