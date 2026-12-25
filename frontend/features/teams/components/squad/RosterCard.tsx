"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, TriangleAlert, Users } from "lucide-react";
import { CountBadge, SectionCard } from "@/common/components/SectionCard";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";
import { pluralise } from "@/common/services/text.service";
import { leaveTeamAction } from "@/features/teams/actions";

type RosterCardProps = {
  teamId: number;
  teamName: string;
  playerCount: number;
  /** False for an admin on their own, who has nobody to hand the team to. */
  canLeave: boolean;
  /** Who takes over when the admin leaves. */
  nextAdmin: { id: number; name: string } | null;
  /** The rows, rendered on the server. */
  children: React.ReactNode;
};

/** The roster's card. Leaving asks first, in a bar under the heading, then goes back to "My teams". */
export function RosterCard({ teamId, teamName, playerCount, canLeave, nextAdmin, children }: RosterCardProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const [confirming, setConfirming] = useState(false);

  return (
    <SectionCard
      tinted
      title="Team members"
      icon={Users}
      description="Add as many players as needed. Only the team admin can add or remove players from the squad."
      badge={<CountBadge>{pluralise(playerCount, "player")} · Unlimited</CountBadge>}
      action={
        canLeave && (
          <Button
            type="button"
            variant="outline"
            aria-expanded={confirming}
            onClick={() => setConfirming(true)}
            className="border-error text-error hover:bg-error-container hover:text-on-error-container"
          >
            <LogOut aria-hidden />
            Leave team
          </Button>
        )
      }
    >
      {confirming && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant bg-error-container px-gutter-lg py-gutter-md text-on-error-container"
        >
          <p className="flex items-center gap-gutter-sm text-label-sm">
            <TriangleAlert className="size-5 shrink-0" aria-hidden />
            {nextAdmin
              ? `You are the team admin. If you leave, ${nextAdmin.name} becomes the team admin.`
              : `You'll leave ${teamName}. To come back, you'll need its team code or an invite.`}
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={() =>
                run(() => leaveTeamAction(teamId, nextAdmin?.id ?? null), {
                  success: `You've left ${teamName}.`,
                  onSuccess: () => router.replace(ROUTES.teams.root),
                })
              }
              className="bg-error text-on-error hover:bg-error/90"
            >
              {pending ? "Leaving…" : "Confirm leave team"}
            </Button>
          </div>
        </div>
      )}
      {children}
    </SectionCard>
  );
}
