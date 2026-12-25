"use client";

import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";
import type { SelectOption } from "@/common/types/FormTypes";
import { cn } from "@/common/lib/utils";

type RoleSelectProps = {
  playerName: string;
  roles: SelectOption[];
  value: number | null;
  /** Server Action with everything but the role bound. */
  action: (roleId: number | null) => Promise<ActionResult>;
  className?: string;
};

/** Playing-role picker for a player in a list. Saves as soon as one is chosen. */
export function RoleSelect({ playerName, roles, value, action, className }: RoleSelectProps) {
  const { pending, run } = useServerAction();
  return (
    <select
      aria-label={`Playing role for ${playerName}`}
      value={value ?? ""}
      disabled={pending || roles.length === 0}
      onChange={(event) => {
        const roleId = Number(event.target.value) || null;
        run(() => action(roleId), { success: "Role saved." });
      }}
      className={cn(
        "h-10 w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md text-on-surface transition-state focus:border-primary focus:outline-2 focus:outline-primary/20 disabled:opacity-60 sm:w-60",
        className,
      )}
    >
      <option value="">No role yet</option>
      {roles.map((role) => (
        <option key={role.value} value={role.value}>
          {role.label}
        </option>
      ))}
    </select>
  );
}
