"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteTournamentAction } from "@/features/organise/actions";
import { Button } from "@/common/components/ui/button";
import { ROUTES } from "@/common/constants/routes";
import { useServerAction } from "@/common/hooks/useServerAction";

/** Delete button that asks for a second click, then returns to "My tournaments". */
export function DeleteTournament({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const { pending, run } = useServerAction();

  const remove = () =>
    run(() => deleteTournamentAction(slug), {
      success: `${name} deleted.`,
      onSuccess: () => router.replace(ROUTES.myTournaments),
    });

  return (
    <div className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center">
      <p className="type-body text-on-surface-variant">
        {confirming
          ? `Delete ${name}? You can't undo this from the website.`
          : "It disappears from every list, along with its teams."}
      </p>
      {confirming ? (
        <div className="flex shrink-0 flex-wrap gap-gutter-sm">
          <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
            Keep it
          </Button>
          <Button type="button" variant="destructive" disabled={pending} onClick={remove}>
            {pending ? "Deleting…" : "Yes, delete"}
          </Button>
        </div>
      ) : (
        <Button type="button" variant="destructive" className="shrink-0" onClick={() => setConfirming(true)}>
          <Trash2 aria-hidden />
          Delete tournament
        </Button>
      )}
    </div>
  );
}
