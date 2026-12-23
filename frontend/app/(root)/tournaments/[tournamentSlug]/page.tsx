import type { Metadata } from "next";
import { Suspense } from "react";
import { TournamentDetailView } from "@/components/tournaments/TournamentDetailView";
import { todayInIndia, tournamentPhase } from "@/lib/tournaments";
import { listCategories } from "@/repository/tournaments/tournaments.repo";
import { getRegistrationsOpen, getTournament, getVisitor } from "../data";

/** Per-request page with a dynamic slug, so it opts out of instant-navigation validation like the team page. */
export const instant = false;

type Props = PageProps<"/tournaments/[tournamentSlug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tournament = await getTournament((await params).tournamentSlug);
  return { title: `${tournament.name} · Force Pulse`, description: tournament.description ?? undefined };
}

async function Tournament({ params }: Props) {
  const { tournamentSlug } = await params;
  const tournament = await getTournament(tournamentSlug);
  const [categories, registrationsOpen, visitor] = await Promise.all([
    listCategories(tournament.slug),
    getRegistrationsOpen(tournament.slug),
    getVisitor(),
  ]);
  return (
    <TournamentDetailView
      tournament={tournament}
      categories={categories ?? []}
      phase={tournamentPhase(tournament, todayInIndia())}
      registrationsOpen={registrationsOpen}
      signedIn={visitor !== undefined}
    />
  );
}

export default function TournamentPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading…</p>
        </div>
      }
    >
      <Tournament {...props} />
    </Suspense>
  );
}
