import Link from "next/link";
import { getPublicTournaments } from "@/app/(root)/tournaments/data";
import { FeaturedEventsSection } from "@/components/home/FeaturedEventsSection";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

/** The next few tournaments that haven't finished. Fetches at request time, so render it inside <Suspense>. */
export async function LiveTournamentsSection() {
  const all = await getPublicTournaments();
  const tournaments = all?.filter((tournament) => tournament.phase !== "past").slice(0, 6) ?? [];

  if (tournaments.length > 0) return <FeaturedEventsSection tournaments={tournaments} />;

  return (
    <FeaturedEventsSection tournaments={[]}>
      <p className="type-body text-on-surface-variant">
        {all ? "No live or upcoming tournaments yet." : "We can't load tournaments right now. Please try again shortly."}
      </p>
      {all && (
        <Link href={ROUTES.organise} className={buttonVariants({ variant: "secondary" })}>
          Organise a tournament
        </Link>
      )}
    </FeaturedEventsSection>
  );
}
