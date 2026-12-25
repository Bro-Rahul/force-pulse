"use client";

import { UserMinus } from "lucide-react";
import { ConfirmButton } from "@/common/components/ConfirmButton";
import { useServerAction } from "@/common/hooks/useServerAction";
import { removeManagerAction, setPermissionAction } from "@/features/organise/actions";
import { PERMISSION_KEYS, PERMISSIONS } from "@/features/tournaments/constants/tournaments";
import type { TournamentPermissionType } from "@/features/tournaments/types/TournamentApiTypes";

type ManagerControlsProps = { slug: string; userId: number; name: string; roles: TournamentPermissionType[] };

/** Changes what one manager can do, or removes them. */
export function ManagerControls({ slug, userId, name, roles }: ManagerControlsProps) {
  const { pending, run } = useServerAction();

  return (
    <div className="flex flex-wrap items-center gap-gutter-md" aria-busy={pending}>
      <fieldset className="flex flex-wrap gap-gutter-md">
        <legend className="sr-only">Access for {name}</legend>
        {PERMISSION_KEYS.map((key) => {
          const checked = roles.includes(key);
          const isOnlyOne = checked && roles.length === 1;
          return (
            <label
              key={key}
              title={isOnlyOne ? "Give them other access first, or remove them" : undefined}
              className="inline-flex min-h-10 items-center gap-gutter-xs type-label text-on-surface"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={checked}
                disabled={pending || isOnlyOne}
                onChange={() => run(() => setPermissionAction(slug, userId, key, !checked), { success: "Access updated." })}
              />
              {PERMISSIONS[key].label}
            </label>
          );
        })}
      </fieldset>
      <ConfirmButton
        label={`Remove ${name}`}
        size="icon"
        variant="ghost"
        confirmText="Yes, remove"
        pending={pending}
        onConfirm={() => run(() => removeManagerAction(slug, userId), { success: `${name} removed.` })}
      >
        <UserMinus aria-hidden />
      </ConfirmButton>
    </div>
  );
}
