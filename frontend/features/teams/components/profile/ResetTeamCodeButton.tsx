"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";

/** Replaces a team's code, for when it reached the wrong people. */
export function ResetTeamCodeButton({ action, className }: { action: () => Promise<ActionResult>; className?: string }) {
  const { pending, run } = useServerAction();
  return (
    <Button
      type="button"
      variant="ghost"
      disabled={pending}
      onClick={() =>
        run(action, { success: "Code reset. The old one has stopped working." })
      }
      className={className}
    >
      <RefreshCw aria-hidden />
      Reset code
    </Button>
  );
}
