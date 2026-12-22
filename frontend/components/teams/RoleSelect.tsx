import type { RoleOption } from "@/lib/teams";
import { cn } from "@/lib/utils";

type RoleSelectProps = {
  playerName: string;
  roles: RoleOption[];
  value: number | null;
  disabled?: boolean;
  onChange: (roleId: number | null) => void;
  className?: string;
};

/** Compact playing-role picker for a row in a player list. */
export function RoleSelect({ playerName, roles, value, disabled, onChange, className }: RoleSelectProps) {
  return (
    <select
      aria-label={`Playing role for ${playerName}`}
      value={value ?? ""}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value) || null)}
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
