import type { Metadata } from "next";
import { Suspense } from "react";
import { ManageTournament } from "@/components/tournaments/ManageTournament";
import { SPORT_LABELS } from "@/constants/tournaments";
import type { SportType } from "@/types/tournaments/TournamentApiTypes";
import { requireSessionUser } from "../../profile/data";
import {
  getAcceptsRegistrations,
  getEditableDetails,
  getManagedTournament,
  getTournamentCategories,
  getTournamentEntries,
  getTournamentManagers,
} from "../data";

export const metadata: Metadata = {
  title: "Manage tournament · Force Pulse",
};

/**
 * Per-request page (signed-in only, dynamic id). As on the team page, the shared header reads usePathname()
 * outside Suspense, which can't be prerendered for a dynamic route.
 */
export const instant = false;

const SPORTS = Object.keys(SPORT_LABELS) as SportType[];

async function Manage({ params, searchParams }: PageProps<"/organise/[tournamentId]">) {
  const { game } = await searchParams;
  const tournament = await getManagedTournament((await params).tournamentId);
  const [categories, details, entries, managers, acceptsRegistrations, user] = await Promise.all([
    getTournamentCategories(tournament.slug),
    getEditableDetails(tournament.slug),
    getTournamentEntries(tournament.slug),
    getTournamentManagers(tournament.slug),
    getAcceptsRegistrations(tournament.slug),
    requireSessionUser(),
  ]);
  return (
    <ManageTournament
      tournament={tournament}
      categories={categories}
      details={details}
      entries={entries}
      managers={managers}
      acceptsRegistrations={acceptsRegistrations}
      currentUserId={user.id}
      defaultSport={SPORTS.find((sport) => sport === game)}
    />
  );
}

export default function ManageTournamentPage(props: PageProps<"/organise/[tournamentId]">) {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading your tournament…</p>
        </div>
      }
    >
      <Manage {...props} />
    </Suspense>
  );
}
