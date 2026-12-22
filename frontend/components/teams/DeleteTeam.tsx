"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteTeamAction } from "@/app/(root)/teams/actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useTeamAction } from "@/hooks/useTeamAction";
import { pluralise } from "@/lib/teams";

type DeleteTeamProps = { teamId: number; name: string; entryCount: number };

/** Owner only. Asks for a second click, then returns to "My teams". */
export function DeleteTeam({ teamId, name, entryCount }: DeleteTeamProps) {
  const router = useRouter();
  const { pending, run } = useTeamAction();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center">
      <p className="type-body text-on-surface-variant">
        {confirming
          ? `Delete ${name}? You can't undo this.`
          : `Removes the team, its players and its invite links${
              entryCount > 0 ? `, and takes it out of ${pluralise(entryCount, "tournament")}` : ""
            }.`}
      </p>
      {confirming ? (
        <div className="flex shrink-0 flex-wrap gap-gutter-sm">
          <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
            Keep it
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() =>
              run(() => deleteTeamAction(teamId), {
                success: `${name} deleted.`,
                onSuccess: () => router.replace(ROUTES.teams.root),
              })
            }
          >
            {pending ? "Deleting…" : "Yes, delete"}
          </Button>
        </div>
      ) : (
        <Button type="button" variant="destructive" className="shrink-0" onClick={() => setConfirming(true)}>
          <Trash2 aria-hidden />
          Delete team
        </Button>
      )}
    </div>
  );
}
