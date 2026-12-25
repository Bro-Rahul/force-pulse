import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";
import { SportFields } from "@/features/organise/components/SportFields";
import {
  CreateTournamentButton,
  CreateTournamentForm,
} from "@/features/organise/components/create/CreateTournamentForm";
import { DetailsFields } from "@/features/organise/components/create/DetailsFields";
import { FacilitiesFields } from "@/features/organise/components/create/FacilitiesFields";
import { FormSection } from "@/features/organise/components/create/FormSection";
import { ChosenSport, FacilitiesCount } from "@/features/organise/components/create/SetupProgress";
import { SetupSummary } from "@/features/organise/components/create/SetupSummary";

export const metadata: Metadata = {
  title: "Organise a tournament · Force Pulse",
};

/**
 * Stitch "Tournament Setup (Single Form)". Reads no session, so it's prerendered and shows straight away;
 * `proxy.ts` sends signed-out visitors to /login.
 */
export default function OrganisePage() {
  return (
    <CreateTournamentForm labelledBy="organise-heading">
      <div className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl lg:flex-row lg:items-center">
          <div className="flex flex-col gap-gutter-xs">
            <Link
              href={ROUTES.tournaments}
              className="inline-flex items-center gap-1.5 self-start text-label-sm text-secondary-container underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to tournaments
            </Link>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 id="organise-heading" className="type-headline-lg text-on-primary">
                Create new tournament
              </h1>
              <span className="badge badge-gold">Draft · Upcoming</span>
            </div>
            <p className="max-w-prose type-body text-on-primary/80">
              Set up the details, facilities and sport rules in one place. It starts as a draft, listed under Upcoming.
            </p>
          </div>
          <CreateTournamentButton variant="secondary" className="w-full sm:w-auto sm:self-start lg:self-auto" />
        </div>
      </div>

      <div className="bg-surface-container-low py-gutter-xl">
        <div className="page-container grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-gutter-xl lg:col-span-8">
            <FormSection
              id="setup-details"
              number="01"
              title="Tournament details"
              description="Name, web address, banner, schedule, venue and rules"
              badge="* Required"
            >
              <DetailsFields />
            </FormSection>
            <FormSection
              id="setup-facilities"
              number="02"
              title="Facilities requested"
              description="Choose the services and venue support you need from Force"
              badge={
                <span>
                  <FacilitiesCount /> selected
                </span>
              }
            >
              <FacilitiesFields />
            </FormSection>
            <FormSection
              id="setup-sport"
              number="03"
              title="Sport and format"
              description="Choose the sport, number of teams, format and any extra details"
              badge={<ChosenSport>* Required</ChosenSport>}
            >
              <SportFields />
            </FormSection>
          </div>
          <SetupSummary />
        </div>
      </div>
    </CreateTournamentForm>
  );
}
