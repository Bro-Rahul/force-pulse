"use client";

import { Plus } from "lucide-react";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";

type AddClubPlayerButtonProps = {
  name: string;
  roleName: string | null;
  /** Bound Server Action that adds them. */
  action: () => Promise<ActionResult>;
};

/** One of the club's players, added to the tournament squad with a click. */
export function AddClubPlayerButton({ name, roleName, action }: AddClubPlayerButtonProps) {
  const { pending, run } = useServerAction();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Add ${name}`}
      onClick={() => run(action, { success: `${name} added.` })}
      className="chip gap-1.5 text-primary disabled:opacity-60"
    >
      <Plus className="size-4" aria-hidden />
      {name}
      {roleName && ` · ${roleName}`}
    </button>
  );
}
