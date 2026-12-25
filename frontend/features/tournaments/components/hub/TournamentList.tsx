import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import type { PublicTournamentType } from "@/features/tournaments/types/TournamentApiTypes";
import { TournamentHubCard } from "./TournamentHubCard";

type TournamentListProps = {
  tournaments: PublicTournamentType[];
  /** Ids of those the visitor helps to run. */
  managedIds: Set<number>;
  /** The page without filters, for "Reset filters". */
  resetHref: string;
};

/** The cards, or a way back when the filters leave none. */
export function TournamentList({ tournaments, managedIds, resetHref }: TournamentListProps) {
  if (tournaments.length === 0) {
    return (
      <HubMessage>
        <SearchX className="size-8 text-on-surface-variant" aria-hidden />
        <h3 className="type-title-lg text-on-surface">No matching tournaments</h3>
        <p className="max-w-md type-body text-on-surface-variant">
          Try another search, or show every sport and status.
        </p>
        <Link href={resetHref} scroll={false} className={buttonVariants({ variant: "default" })}>
          Reset filters
        </Link>
      </HubMessage>
    );
  }
  return (
    <ul className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
      {tournaments.map((tournament) => (
        <li key={tournament.id} className="grid min-w-0">
          <TournamentHubCard tournament={tournament} canManage={managedIds.has(tournament.id)} />
        </li>
      ))}
    </ul>
  );
}

/** White box shown in place of the cards. */
export function HubMessage({ children, alert }: { children: React.ReactNode; alert?: boolean }) {
  return (
    <div
      role={alert ? "alert" : undefined}
      className="flex flex-col items-center gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center type-body text-on-surface-variant"
    >
      {children}
    </div>
  );
}
