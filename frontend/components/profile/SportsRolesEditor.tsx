"use client";

import { useState } from "react";
import { Check, Medal, RotateCcw } from "lucide-react";
import { updateSportsRoles } from "@/app/(root)/profile/actions";
import { ProfileSectionCard } from "@/components/profile/ProfileSectionCard";
import { RoleGroup } from "@/components/sportsRoles/RoleGroup";
import { sportIcon } from "@/lib/sportIcon";
import { Button } from "@/components/ui/button";
import { useSaveProfile } from "@/hooks/useSaveProfile";
import { pickedRoleLabels, pickedToIds, toggleRole, type PickedSport } from "@/lib/sportsRolesTree";
import type { SportsRoleNode } from "@/types/sportsAndRolesTypes";
import { sportAndRolesValidator } from "@/validators/onBoardingValidators";

const idsKey = (picked: PickedSport[]) => pickedToIds(picked).sort((a, b) => a - b).join(",");

type SportsRolesEditorProps = {
  /** Every sport with its nested roles. */
  sports: SportsRoleNode[];
  /** What is saved on the profile now. */
  saved: PickedSport[];
};

/** Stitch "Sports & playing roles" card: a summary of the active sports, then the sport → role picker and save. */
export function SportsRolesEditor({ sports, saved }: SportsRolesEditorProps) {
  const [picked, setPicked] = useState(saved);
  const [activeSportId, setActiveSportId] = useState(saved[0]?.sportId ?? sports[0]?.id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const save = useSaveProfile();

  const dirty = idsKey(picked) !== idsKey(saved);
  const activeSport = sports.find((s) => s.id === activeSportId);
  const pickedInSport = picked.find((s) => s.sportId === activeSportId)?.roles ?? [];
  const rolesCount = picked.reduce((n, s) => n + s.roles.length, 0);

  const onToggle = (sportId: number, role: SportsRoleNode) => {
    setError(undefined);
    setPicked((current) => toggleRole(current, sportId, role));
  };

  const onSave = async () => {
    const valid = sportAndRolesValidator.safeParse(picked);
    if (!valid.success) {
      setError(valid.error.issues[0]?.message);
      return;
    }
    setSaving(true);
    await save(() => updateSportsRoles(pickedToIds(picked)), "Sports roles saved");
    setSaving(false);
  };

  const onReset = () => {
    setError(undefined);
    setPicked(saved);
  };

  return (
    <ProfileSectionCard
      title="Sports & playing roles"
      icon={Medal}
      description="Organisers use these to place you in the right tournaments and auction pools"
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* Active sports summary (follows the picker live) */}
        <div className="flex flex-col gap-gutter-sm">
          <h3 className="type-eyebrow">Active sports &amp; roles on your profile</h3>
          {picked.length === 0 ? (
            <p className="rounded-xl border border-dashed border-outline-variant p-gutter-md type-body text-on-surface-variant">
              No sports on your profile yet. Choose a sport below and select your roles.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              {picked.map(({ sportId, roles }) => {
                const sport = sports.find((s) => s.id === sportId);
                if (!sport) return null;
                const Icon = sportIcon(sport.name);
                return (
                  <li
                    key={sportId}
                    className="flex items-start gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-md"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-variant text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="flex min-w-0 flex-col gap-gutter-xs">
                      <span className="type-title-md capitalize text-on-surface">{sport.name}</span>
                      <ul className="flex flex-wrap gap-gutter-xs" aria-label={`${sport.name} roles`}>
                        {pickedRoleLabels(sport, roles).map((label) => (
                          <li key={label} className="badge badge-gold capitalize">
                            {label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Picker */}
        <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md sm:p-gutter-lg">
          <div className="flex flex-col justify-between gap-gutter-xs sm:flex-row sm:items-center">
            <h3 className="type-title-md text-on-surface">Configure sports &amp; roles</h3>
            <span className="text-label-sm text-on-surface-variant">Choose a sport, then select your roles</span>
          </div>

          {sports.length === 0 ? (
            <p className="type-body text-on-surface-variant">No sports are available yet. Check back soon.</p>
          ) : (
            <>
              <div className="flex flex-col gap-gutter-xs">
                <span id="profile-choose-sport" className="text-label-sm text-on-surface-variant">
                  1. Choose sport
                </span>
                <div role="group" aria-labelledby="profile-choose-sport" className="flex flex-wrap gap-gutter-sm">
                  {sports.map((s) => {
                    const Icon = sportIcon(s.name);
                    const count = picked.find((p) => p.sportId === s.id)?.roles.length ?? 0;
                    return (
                      <Button
                        key={s.id}
                        type="button"
                        aria-pressed={s.id === activeSportId}
                        onClick={() => setActiveSportId(s.id)}
                        className="chip gap-1.5 capitalize"
                      >
                        <Icon className="size-4" aria-hidden />
                        {s.name}
                        {count > 0 && (
                          <span className="font-mono text-label-sm tabular-nums" aria-label={`${count} selected`}>
                            ({count})
                          </span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {activeSport && (
                <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                  <span id="profile-choose-roles" className="text-label-sm text-on-surface-variant">
                    2. Select playing roles for <span className="capitalize">{activeSport.name}</span>
                  </span>
                  {activeSport.children.length === 0 ? (
                    <p className="text-label-sm text-on-surface-variant">No roles listed for this sport yet.</p>
                  ) : (
                    <RoleGroup
                      roles={activeSport.children}
                      picked={pickedInSport}
                      onToggle={(role) => onToggle(activeSport.id, role)}
                      labelledBy="profile-choose-roles"
                    />
                  )}
                </div>
              )}
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-sm">
            <span className="text-label-sm tabular-nums text-on-surface-variant" aria-live="polite">
              {rolesCount} {rolesCount === 1 ? "role" : "roles"} selected across {picked.length}{" "}
              {picked.length === 1 ? "sport" : "sports"}
            </span>
            <div className="flex items-center gap-gutter-sm">
              {dirty && (
                <Button type="button" variant="ghost" onClick={onReset} disabled={saving}>
                  <RotateCcw data-icon="inline-start" aria-hidden />
                  Undo changes
                </Button>
              )}
              <Button type="button" variant="secondary" onClick={onSave} disabled={!dirty || saving}>
                <Check data-icon="inline-start" aria-hidden />
                {saving ? "Saving…" : "Save sports roles"}
              </Button>
            </div>
          </div>
          {error && (
            <span role="alert" className="-mt-gutter-xs text-label-sm text-error">
              {error}
            </span>
          )}
        </div>
      </div>
    </ProfileSectionCard>
  );
}
