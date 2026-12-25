"use client";

import { useRouter } from "next/navigation";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";
import { ConfirmButton } from "./ConfirmButton";

type ConfirmActionButtonProps = Omit<React.ComponentProps<typeof ConfirmButton>, "pending" | "onConfirm"> & {
  /** A Server Action with its arguments bound: `deleteThing.bind(null, id)`. */
  action: () => Promise<ActionResult>;
  /** Toast shown when it works. */
  success: string;
  /** Where to go afterwards, when the page is about what was removed. */
  redirectTo?: string;
};

/** Runs a Server Action after a second click. Server components can render it, because it takes no event handlers. */
export function ConfirmActionButton({ action, success, redirectTo, ...button }: ConfirmActionButtonProps) {
  const router = useRouter();
  const { pending, run } = useServerAction();

  return (
    <ConfirmButton
      {...button}
      pending={pending}
      onConfirm={() => run(action, { success, onSuccess: () => redirectTo && router.replace(redirectTo) })}
    />
  );
}
