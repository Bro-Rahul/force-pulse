import type { Metadata } from "next";
import { OnboardingStepper } from "@/components/onboarding/OnboardingStepper";
import { SportsRolesStep } from "@/components/onboarding/SportsRolesStep";
import { SportsAndRolesTypes } from "@/types/sportsAndRolesTypes";
import { buildSportsRolesTree } from "@/lib/sportsRolesTree";
import { api } from "@/repository/api";

export const metadata: Metadata = {
  title: "Sports & roles · Onboarding · Force Pulse",
};

export default async function SportsRolesPage() {
  const sportsAndRoles = await api.get<SportsAndRolesTypes[]>("/sports-roles");
  const sports = buildSportsRolesTree(sportsAndRoles ?? []);

  return (
    <>
      <OnboardingStepper current={3} />
      <SportsRolesStep sports={sports} />
    </>
  );
}
