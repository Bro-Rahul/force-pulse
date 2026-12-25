import { CirclePlus, KeyRound, Ticket, UserPlus } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { Skeleton } from "@/common/components/ui/skeleton";
import { createTeamUrl, joinTeamUrl, readTeamAction } from "@/features/teams/services/teamUrls.service";
import { CreateTeamForm } from "./CreateTeamForm";
import { JoinCodeForm } from "./JoinCodeForm";
import { SwitchLinks } from "@/common/components/SwitchLinks";

const whiteBadge = "badge border border-outline-variant bg-surface-container-lowest text-primary";

/** Create a team, or join one with either kind of code. Forms that aren't open stay mounted, so they keep what was typed. */
export async function TeamActionCard({ searchParams }: Pick<PageProps<"/teams">, "searchParams">) {
  const { joining, method } = readTeamAction(await searchParams);
  const byInvite = method === "invite-code";

  return (
    <SectionCard
      tinted
      title={joining ? "1. Join a team" : "1. Create a new team"}
      icon={joining ? KeyRound : CirclePlus}
      description={
        joining
          ? "Join a squad using a shared team code or a personal player invite code sent by a team admin"
          : "Add unlimited players after creation; only the team admin can edit the team profile or add and remove players"
      }
      badge={
        <span className={whiteBadge}>
          {!joining ? "You become team admin" : byInvite ? "Use player invite code" : "Paste unique team code"}
        </span>
      }
      action={
        <SwitchLinks
          label="Create or join a team"
          className="bg-surface-container-lowest"
          links={[
            { href: createTeamUrl, text: "Create a new team", icon: UserPlus, active: !joining },
            { href: joinTeamUrl(), text: "Join a team", icon: KeyRound, active: joining },
          ]}
        />
      }
    >
      <div id="create-team-form" hidden={joining}>
        <CreateTeamForm />
      </div>
      <div hidden={!joining}>
        <div className="flex flex-col gap-gutter-md p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
            <SwitchLinks
              label="How to join"
              className="bg-surface-container-low"
              links={[
                { href: joinTeamUrl(), text: "By team code", icon: KeyRound, active: !byInvite },
                { href: joinTeamUrl("invite-code"), text: "By player invite code", icon: Ticket, active: byInvite },
              ]}
            />
            <p className="text-label-sm text-on-surface-variant">
              {byInvite
                ? "Paste the personal invite code or link a team admin sent you"
                : "Enter the team's shared code to join the squad directly"}
            </p>
          </div>
          <div hidden={byInvite}>
            <JoinCodeForm method="team-code" />
          </div>
          <div hidden={!byInvite}>
            <JoinCodeForm method="invite-code" />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

export function TeamActionSkeleton() {
  return (
    <div role="status" aria-label="Loading the form">
      <Skeleton className="h-150 rounded-2xl motion-reduce:animate-none md:h-90 lg:h-72" />
    </div>
  );
}
