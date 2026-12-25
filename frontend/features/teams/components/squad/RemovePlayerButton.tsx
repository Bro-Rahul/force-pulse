import { UserMinus } from "lucide-react";
import { ConfirmActionButton } from "@/common/components/ConfirmActionButton";
import type { ActionResult } from "@/common/types/ActionTypes";

/** Takes a player out of the team after a second click. `action` is a bound Server Action. */
export function RemovePlayerButton({ name, action }: { name: string; action: () => Promise<ActionResult> }) {
  return (
    <ConfirmActionButton
      label={`Remove ${name}`}
      variant="outline"
      className="text-error hover:bg-error-container hover:text-on-error-container"
      confirmText="Yes, remove"
      action={action}
      success={`${name} removed.`}
    >
      <UserMinus aria-hidden />
      Remove
    </ConfirmActionButton>
  );
}
