import type { Metadata } from "next";
import { OnboardingStepper } from "@/features/onboarding/components/OnboardingStepper";
import { StepPanel } from "@/features/onboarding/components/StepPanel";
import { SportsRolesForm } from "@/features/onboarding/components/sports-roles/SportsRolesForm";
import { buildSportsRolesTree } from "@/common/services/sportsRoles.service";
import { listSportsRoles } from "@/common/repository/sportsRoles.repo";

export const metadata: Metadata = {
  title: "Sports & roles · Onboarding · Force Pulse",
};

export default async function SportsRolesPage() {
  const sports = buildSportsRolesTree((await listSportsRoles()) ?? []);

  return (
    <>
      <OnboardingStepper current={3} />
      <StepPanel
        title="Select Your Sports & Playing Roles"
        description="Choose one or more sports and your preferred roles for player auctions"
      >
        <SportsRolesForm sports={sports} />
      </StepPanel>
    </>
  );
}
