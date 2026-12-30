"use client";

import { useState } from "react";
import { CircleCheck, LoaderCircle, Radio, Undo2 } from "lucide-react";
import { setTournamentStatusAction } from "@/features/organise/actions";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { TournamentStatusType } from "@/features/tournaments/types/TournamentApiTypes";

const SUCCESS = {
  DRAFT: "Moved back to Upcoming.",
  LIVE: "It's live. Everyone sees it under Live.",
  COMPLETED: "Finished. Everyone sees it under Past.",
};

/** Moves a tournament from Upcoming (draft) to Live to Past. Finishing asks for a second click, as it can't be undone. */
export function PublishControl({ slug, status }: { slug: string; status: TournamentStatusType }) {
  const [confirming, setConfirming] = useState(false);
  const { pending, run } = useServerAction();
  if (status === "DELETED" || status === "COMPLETED") return null;

  const change = (next: keyof typeof SUCCESS) =>
    run(() => setTournamentStatusAction(slug, next), {
      success: SUCCESS[next],
      onSuccess: () => setConfirming(false),
      onFailure: () => setConfirming(false),
    });

  const spinner = <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden />;

  if (status === "DRAFT") {
    return (
      <Button type="button" variant="secondary" size="lg" disabled={pending} onClick={() => change("LIVE")}>
        {pending ? spinner : <Radio aria-hidden />}
        Make it live
      </Button>
    );
  }

  return (
    <div className="flex shrink-0 flex-col gap-gutter-sm md:items-end">
      {confirming && (
        <p role="alert" className="max-w-xs text-label-sm text-on-primary md:text-right">
          Finish it? You can&apos;t undo this. Afterwards it can&apos;t be deleted, and its details, teams, matches and scores can&apos;t be changed.
        </p>
      )}
      <div className="flex flex-wrap gap-gutter-sm">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={pending}
          onClick={() => (confirming ? setConfirming(false) : change("DRAFT"))}
        >
          {!confirming && <Undo2 aria-hidden />}
          {confirming ? "Keep it live" : "Back to upcoming"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          disabled={pending}
          onClick={() => (confirming ? change("COMPLETED") : setConfirming(true))}
        >
          {pending ? spinner : <CircleCheck aria-hidden />}
          {confirming ? "Yes, finish it" : "Finish tournament"}
        </Button>
      </div>
    </div>
  );
}
