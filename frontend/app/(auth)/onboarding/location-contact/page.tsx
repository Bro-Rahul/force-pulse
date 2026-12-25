import type { Metadata } from "next";
import { LocationContactForm } from "@/features/onboarding/components/location-contact/LocationContactForm";
import { OnboardingStepper } from "@/features/onboarding/components/OnboardingStepper";
import { StepPanel } from "@/features/onboarding/components/StepPanel";

export const metadata: Metadata = {
  title: "Location & contact · Onboarding · Force Pulse",
};

export default function LocationContactPage() {
  return (
    <>
      <OnboardingStepper current={2} />
      <StepPanel
        title="Location & Guardian Contact"
        description="Helps match you with nearby city leagues and provides an emergency match-day contact"
      >
        <LocationContactForm />
      </StepPanel>
    </>
  );
}
