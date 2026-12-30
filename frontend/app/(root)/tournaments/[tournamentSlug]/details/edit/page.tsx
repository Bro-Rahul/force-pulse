import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ListChecks, Pencil, Trash2 } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { TabSkeleton } from "@/common/components/TabStates";
import { ROUTES } from "@/common/constants/routes";
import { DeleteTournament } from "@/features/organise/components/manage/DeleteTournament";
import { EditTournamentForm } from "@/features/organise/components/manage/EditTournamentForm";
import { SportDetailForm } from "@/features/organise/components/manage/SportDetailForm";
import { getTournament, getTournamentAccess } from "@/features/tournaments/data";
import { isTournamentFinished, sportSummary } from "@/features/tournaments/services/tournaments.service";

export const metadata: Metadata = { title: "Edit details" };

type Props = Pick<PageProps<"/tournaments/[tournamentSlug]/details/edit">, "params">;

/** For those who may edit the tournament; anyone else goes to its details. The backend checks this too. */
async function EditDetails({ params }: Props) {
  const { tournamentSlug: slug } = await params;
  const [tournament, access] = await Promise.all([getTournament(slug), getTournamentAccess(slug)]);
  const { managed, details, isAdmin } = access;
  if (!managed || !details) redirect(ROUTES.tournamentDetail(slug, "details"));

  const { sportDetail, registeredTeams, tournamentStatus } = tournament;
  // An organiser can still move the end date once it has passed, until the tournament is marked as finished.
  if (tournamentStatus === "COMPLETED") redirect(ROUTES.tournamentDetail(slug, "details"));
  return (
    <>
      <Link
        href={ROUTES.tournamentDetail(slug, "details")}
        className="inline-flex items-center gap-gutter-xs self-start type-label text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to details
      </Link>
      {!isTournamentFinished(tournament) && (
        <SectionCard
          tinted
          title="Sport and format"
          icon={ListChecks}
          description={`${sportSummary(sportDetail)} · up to ${sportDetail.totalTeams} teams`}
        >
          <SportDetailForm slug={slug} sportDetail={sportDetail} hasTeams={registeredTeams > 0} />
        </SectionCard>
      )}
      <div id="edit-details" className="scroll-mt-40">
        <SectionCard tinted title="Edit details" icon={Pencil} description="Everyone sees your changes straight away.">
          <EditTournamentForm slug={slug} details={details} hasLogo={managed.logo !== null} />
        </SectionCard>
      </div>
      {isAdmin && (
        <SectionCard
          tinted
          title="Delete tournament"
          icon={Trash2}
          description="Removes it for everyone, including its other managers."
        >
          <DeleteTournament slug={slug} name={tournament.name} />
        </SectionCard>
      )}
    </>
  );
}

export default function EditDetailsPage({ params }: Props) {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <Suspense fallback={<TabSkeleton />}>
        <EditDetails params={params} />
      </Suspense>
    </div>
  );
}
