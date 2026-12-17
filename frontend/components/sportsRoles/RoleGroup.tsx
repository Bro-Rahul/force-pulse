"use client";

import { CornerDownRight, Feather, Goal, Swords, Trophy, Volleyball, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SportsRoleNode } from "@/types/sportsAndRolesTypes";

const SPORT_ICONS: Record<string, LucideIcon> = {
  cricket: Trophy,
  football: Goal,
  badminton: Feather,
  kabaddi: Swords,
  volleyball: Volleyball,
};

/** Nearest lucide icon for a sport name (Stitch uses Material `sports_*` symbols). */
export const sportIcon = (name: string): LucideIcon => SPORT_ICONS[name.toLowerCase()] ?? Trophy;

const ROLE_CHIP =
  "rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-md py-1.5 type-label capitalize text-on-surface transition-state hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-transparent aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container aria-pressed:hover:bg-gold-accent";

type RoleGroupProps = {
  roles: SportsRoleNode[];
  picked: number[];
  onToggle: (role: SportsRoleNode) => void;
  labelledBy?: string;
  label?: string;
};

/** A row of role chips. For each picked role that has sub-roles, an indented group follows (recursively). */
export function RoleGroup({ roles, picked, onToggle, labelledBy, label }: RoleGroupProps) {
  const openParents = roles.filter((r) => r.children.length > 0 && picked.includes(r.id));

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div
        role="group"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        className="flex flex-wrap gap-gutter-sm"
      >
        {roles.map((role) => (
          <Button
            key={role.id}
            type="button"
            aria-pressed={picked.includes(role.id)}
            onClick={() => onToggle(role)}
            className={ROLE_CHIP}
          >
            {role.name}
          </Button>
        ))}
      </div>

      {openParents.map((parent) => (
        <div
          key={parent.id}
          className="flex flex-col gap-gutter-xs border-l-2 border-outline-variant pl-gutter-md motion-safe:animate-in motion-safe:fade-in"
        >
          <span className="flex items-center gap-1 text-label-sm text-on-surface-variant">
            <CornerDownRight className="size-4" aria-hidden />
            <span>
              <span className="capitalize">{parent.name}</span> type
            </span>
          </span>
          <RoleGroup roles={parent.children} picked={picked} onToggle={onToggle} label={`${parent.name} type`} />
        </div>
      ))}
    </div>
  );
}
