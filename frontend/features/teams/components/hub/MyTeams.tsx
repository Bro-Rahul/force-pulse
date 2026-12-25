import { Shield } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { Skeleton } from "@/common/components/ui/skeleton";
import { requireSessionUser } from "@/common/data";
import { siteOrigin } from "@/common/lib/siteOrigin";
import { pluralise } from "@/common/services/text.service";
import { getMyTeamsWithSquads } from "@/features/teams/data";
import { TeamCard } from "./TeamCard";

const CARD = {
  title: "2. My teams",
  icon: Shield,
  description: "View team members, invite players by email, or copy and share each team's unique team code",
  tinted: true,
};

/** The user's teams. Reads the session, so render it inside <Suspense> with `MyTeamsSkeleton`. */
export async function MyTeams() {
  const [{ id: currentUserId }, teams, origin] = await Promise.all([
    requireSessionUser(),
    getMyTeamsWithSquads(),
    siteOrigin(),
  ]);

  return (
    <SectionCard {...CARD} badge={<CountBadge>{pluralise(teams.length, "team")}</CountBadge>}>
      {teams.length > 0 ? (
        <div className="grid grid-cols-1 gap-gutter-lg p-gutter-md sm:p-gutter-lg md:grid-cols-2">
          {teams.map(({ team, ...squad }) => (
            <TeamCard key={team.id} team={team} currentUserId={currentUserId} origin={origin} {...squad} />
          ))}
        </div>
      ) : (
        <p className="p-gutter-xl text-center type-body text-on-surface-variant">
          You aren&apos;t in any teams yet. Create one above, or join one with a code.
        </p>
      )}
    </SectionCard>
  );
}

export function MyTeamsSkeleton() {
  return (
    <SectionCard {...CARD}>
      <div
        className="grid grid-cols-1 gap-gutter-lg p-gutter-md sm:p-gutter-lg md:grid-cols-2"
        role="status"
        aria-label="Loading your teams"
      >
        <Skeleton className="h-90 rounded-xl motion-reduce:animate-none" />
        <Skeleton className="h-90 rounded-xl motion-reduce:animate-none" />
      </div>
    </SectionCard>
  );
}
