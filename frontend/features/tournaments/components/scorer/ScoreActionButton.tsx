"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";

type ScoreActionButtonProps = Pick<React.ComponentProps<typeof Button>, "variant" | "children"> & {
  /** A Server Action with its arguments bound. */
  action: () => Promise<ActionResult>;
  success: string;
};

/** Runs a Server Action on one click. Only for what can be undone. */
export function ScoreActionButton({ action, success, ...button }: ScoreActionButtonProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  return (
    <Button
      {...button}
      type="button"
      disabled={pending}
      // It most likely failed because someone else scored too, so show how it really stands.
      onClick={() => run(action, { success, onFailure: () => router.refresh() })}
    />
  );
}
