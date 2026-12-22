import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TournamentBrowser } from "@/components/tournaments/TournamentBrowser";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { getPublicTournaments } from "./data";

export const metadata: Metadata = {
  title: "Tournaments · Force Pulse",
  description: "Upcoming, live and past tournaments on Force Pulse.",
};

async function Tournaments() {
  const tournaments = await getPublicTournaments();
  if (!tournaments) {
    return (
      <p role="alert" className="type-body text-on-surface-variant">
        We can&apos;t load tournaments right now. Please try again shortly.
      </p>
    );
  }
  return <TournamentBrowser tournaments={tournaments} />;
}

export default function TournamentsPage() {
  return (
    <>
      <section aria-labelledby="tournaments-heading" className="border-b border-primary-container bg-primary text-on-primary">
        <div className="page-container flex flex-col justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
          <div className="flex flex-col gap-gutter-xs">
            <h1 id="tournaments-heading" className="type-headline-lg text-on-primary">
              Tournaments
            </h1>
            <p className="max-w-prose type-body text-on-primary/80">
              See what&apos;s coming up, what&apos;s being played now and what has finished.
            </p>
          </div>
          <Link href={ROUTES.organise} className={buttonVariants({ variant: "secondary" })}>
            Organise a tournament
          </Link>
        </div>
      </section>
      <div className="flex-1 bg-surface-container-low py-gutter-xl">
        <div className="page-container">
          <Suspense fallback={<p className="type-body text-on-surface-variant">Loading tournaments…</p>}>
            <Tournaments />
          </Suspense>
        </div>
      </div>
    </>
  );
}
