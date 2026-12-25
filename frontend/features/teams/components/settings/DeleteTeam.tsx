"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, TriangleAlert } from "lucide-react";
import { deleteTeamAction } from "@/features/teams/actions";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";

type DeleteTeamProps = {
  teamId: number;
  name: string;
  /** What goes with it, e.g. "6 players and 2 pending invites". */
  contents: string;
};

/** The delete card. Asks first, in a bar under the heading, then returns to "My teams". */
export function DeleteTeam({ teamId, name, contents }: DeleteTeamProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();
  const [confirming, setConfirming] = useState(false);

  return (
    <section
      aria-labelledby="delete-team-heading"
      className="overflow-hidden rounded-2xl border border-error/40 bg-surface-container-lowest"
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-md bg-error-container/40 px-gutter-lg py-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <Trash2 className="size-5.5 shrink-0 text-error" aria-hidden />
          <div className="min-w-0">
            <h2 id="delete-team-heading" className="type-title-lg text-on-surface">
              Delete team
            </h2>
            <p className="text-label-sm text-on-surface-variant">
              Permanently remove this team, its roster, and pending invites. This action cannot be undone.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          aria-expanded={confirming}
          onClick={() => setConfirming(true)}
          className="border-error text-error hover:bg-error-container hover:text-on-error-container"
        >
          <Trash2 aria-hidden />
          Delete team
        </Button>
      </header>
      {confirming && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-gutter-md bg-error-container px-gutter-lg py-gutter-md text-on-error-container"
        >
          <p className="flex items-center gap-gutter-sm text-label-sm">
            <TriangleAlert className="size-5 shrink-0" aria-hidden />
            Delete {name} permanently? This removes {contents}.
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={() =>
                run(() => deleteTeamAction(teamId), {
                  success: `${name} deleted.`,
                  onSuccess: () => router.replace(ROUTES.teams.root),
                })
              }
              className="bg-error text-on-error hover:bg-error/90"
            >
              {pending ? "Deleting…" : "Confirm delete team"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
