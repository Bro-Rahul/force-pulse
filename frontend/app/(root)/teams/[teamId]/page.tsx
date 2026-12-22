import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamDetailView } from "@/components/teams/TeamDetailView";
import { requireSessionUser } from "@/app/(root)/profile/data";
import type { TeamDetailType } from "@/types/teams/TeamApiTypes";
import type { Team } from "@/types/teams/TeamTypes";
import { getTeam } from "../data";

/**
 * Per-request page (signed-in only, dynamic slug). The shared header reads usePathname() outside Suspense,
 * which a dynamic-param route can't prerender, so this route opts out of instant-navigation validation.
 */
export const instant = false;

/** `GET /teams/{slug}` → the view model the team page components use. Roles aren't in the API yet. */
function toTeam(team: TeamDetailType): Team {
  return {
    id: team.slug,
    name: team.teamName,
    city: team.address,
    sportsLabel: "",
    bio: team.teamBio,
    banner: team.teamBanner ?? undefined,
    adminId: team.adminId != null ? String(team.adminId) : "",
    players: (team.teamPlayers ?? []).map((player) => ({
      id: String(player.id),
      name: player.username,
      handle: `@${player.username}`,
    })),
    roles: [],
  };
}

export async function generateMetadata({ params }: PageProps<"/teams/[teamId]">): Promise<Metadata> {
  const team = await getTeam((await params).teamId);
  return { title: `${team.teamName} · Teams · Force Pulse` };
}

async function TeamPageContent({ params }: { params: PageProps<"/teams/[teamId]">["params"] }) {
  const { teamId: slug } = await params;
  const [user, team] = await Promise.all([requireSessionUser(), getTeam(slug)]);
  return <TeamDetailView team={toTeam(team)} currentPlayerId={String(user.id)} />;
}

/** The `[teamId]` segment holds the team's slug, which is what the backend looks teams up by. */
export default function TeamPage({ params }: PageProps<"/teams/[teamId]">) {
  return (
    <Suspense
      fallback={
        <div className="page-container py-section" aria-busy>
          <p className="type-body text-on-surface-variant">Loading team…</p>
        </div>
      }
    >
      <TeamPageContent params={params} />
    </Suspense>
  );
}
