import Link from "next/link";
import { FileText, Info, Pencil, ScrollText, Trophy } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { buttonVariants } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { cn } from "@/common/lib/utils";
import { formatPhone, sportSummary } from "@/features/tournaments/services/tournaments.service";
import type { PublicTournamentDetailsType } from "@/features/tournaments/types/TournamentApiTypes";
import { TournamentContacts } from "./TournamentContacts";

type TournamentDetailsProps = {
  tournament: PublicTournamentDetailsType;
  /** Adds the button to the edit page, until the tournament is marked as finished. */
  canEdit: boolean;
};

/** What everyone reads about a tournament: its details, description, rules and who to contact. */
export function TournamentDetails({ tournament, canEdit }: TournamentDetailsProps) {
  const { sportDetail, officials = [] } = tournament;
  const organiser = officials.find(({ roles }) => roles.includes("TOURNAMENT_ADMIN"));
  const facts = [
    { key: "Tournament name", value: tournament.name },
    { key: "Format", value: sportSummary(sportDetail) },
    { key: "Organiser name", value: organiser?.username },
    { key: "Organiser phone", value: organiser && (organiser.phoneNumber ? formatPhone(organiser.phoneNumber) : "No phone number") },
    ...(sportDetail.additionalDetails?.additionalDetails ?? []),
  ].filter(({ value }) => value);
  const texts = [
    { title: "About", icon: Info, text: tournament.description },
    { title: "Game rules", icon: ScrollText, text: tournament.gameRules },
    { title: "Terms and conditions", icon: FileText, text: tournament.termsAndConditions },
  ];

  return (
    <>
      <SectionCard
        tinted
        title="Tournament details"
        icon={Trophy}
        description="Format, organiser and additional details"
        action={
          canEdit &&
          tournament.tournamentStatus !== "COMPLETED" && (
            <Link href={ROUTES.manageTournament(tournament.slug)} className={buttonVariants()}>
              <Pencil aria-hidden />
              Edit details
            </Link>
          )
        }
      >
        <dl className="grid grid-cols-1 gap-gutter-md p-gutter-lg md:grid-cols-2">
          {facts.map(({ key, value }, index) => (
            <div key={index} className="flex min-w-0 flex-col gap-1.5">
              <dt className="text-label-sm text-on-surface">{key}</dt>
              <dd className="rounded-lg border border-outline-variant bg-surface-container-low px-3.5 py-2.5 type-body tabular-nums wrap-break-word text-on-surface">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </SectionCard>

      {texts.map(({ title, icon, text }) => (
        <SectionCard key={title} tinted title={title} icon={icon}>
          <p
            className={cn(
              "max-w-prose p-gutter-lg type-body wrap-break-word whitespace-pre-line",
              text ? "text-on-surface" : "text-on-surface-variant",
            )}
          >
            {text || "Not added yet."}
          </p>
        </SectionCard>
      ))}

      {officials.length > 0 && <TournamentContacts officials={officials} />}
    </>
  );
}
