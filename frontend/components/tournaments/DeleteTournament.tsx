"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { deleteTournamentAction } from "@/app/(root)/organise/actions";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

/** Delete button that asks for a second click, then returns to "My tournaments". */
export function DeleteTournament({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      try {
        const result = await deleteTournamentAction(slug);
        if (!result.ok) {
          toast.error(result.message);
          return;
        }
      } catch {
        toast.error("Something went wrong. Please try again.");
        return;
      }
      toast.success(`${name} deleted.`);
      router.replace(ROUTES.organise);
    });
  }

  return (
    <div className="flex flex-col justify-between gap-gutter-md p-gutter-lg sm:flex-row sm:items-center">
      <p className="type-body text-on-surface-variant">
        {confirming
          ? `Delete ${name}? You can't undo this from the website.`
          : "To hide it for a while, unpublish it instead."}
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
