"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";

type JoinTeamButtonProps = {
  teamName: string;
  /** Bound Server Action that adds the visitor to the team. */
  joinAction: () => Promise<ActionResult>;
  /** The team's page, to open afterwards. */
  joinedHref: string;
};

export function JoinTeamButton({ teamName, joinAction, joinedHref }: JoinTeamButtonProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  return (
    <Button
      type="button"
      className="h-11 shrink-0 md:px-gutter-xl"
      disabled={pending}
      onClick={() =>
        run(joinAction, {
          success: `You're in ${teamName}.`,
          onSuccess: () => router.replace(joinedHref),
        })
      }
    >
      {pending ? "Joining…" : "Join team"}
    </Button>
  );
}
