"use client";

import { useRef, useState } from "react";
import { UserMinus, UserPlus } from "lucide-react";
import { addManagerAction, removeManagerAction, setPermissionAction } from "@/app/(root)/organise/actions";
import { ConfirmButton } from "@/components/auctions/ConfirmButton";
import { UserAvatar } from "@/components/common/UserAvatar";
import { SelectField, TextField } from "@/components/onboarding/FormField";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/constants/tournaments";
import { useTeamAction } from "@/hooks/useTeamAction";
import type { TournamentManagerType, TournamentPermissionType } from "@/types/tournaments/TournamentApiTypes";

const PERMISSION_KEYS = Object.keys(PERMISSIONS) as TournamentPermissionType[];
const PERMISSION_OPTIONS = PERMISSION_KEYS.map((value) => ({ value, label: PERMISSIONS[value].label }));

type ManageAccessProps = {
  slug: string;
  managers: TournamentManagerType[];
  currentUserId: number;
};

/** Admins only: add people by email, change what they can do, or remove them. */
export function ManageAccess({ slug, managers, currentUserId }: ManageAccessProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { pending, run } = useTeamAction();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const nameOf = (manager: TournamentManagerType) => manager.username || manager.email;
  const people = [...managers].sort(
    (a, b) =>
      Number(b.id === currentUserId) - Number(a.id === currentUserId) || nameOf(a).localeCompare(nameOf(b)),
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => addManagerAction(slug, data), {
      success: "Access given.",
      onSuccess: () => {
        setErrors({});
        formRef.current?.reset();
      },
      onFailure: (result) => setErrors(result.errors ?? {}),
    });
  }

  return (
    <div className="flex flex-col divide-y divide-outline-variant" aria-busy={pending}>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 items-start gap-gutter-md p-gutter-lg md:grid-cols-[2fr_1fr_auto]"
      >
        <TextField
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="off"
          placeholder="name@example.com"
          hint="The Google account they use to sign in to Force Pulse."
          error={errors.email}
        />
        <SelectField
          label="Access"
          name="permission"
          required
          placeholder="Choose access"
          options={PERMISSION_OPTIONS}
          error={errors.permission}
        />
        {/* Lines the button up with the inputs, below their labels. */}
        <Button type="submit" disabled={pending} className="h-11 md:mt-6.5">
          <UserPlus aria-hidden />
          Give access
        </Button>
        <dl className="flex flex-col gap-gutter-xs text-label-sm text-on-surface-variant md:col-span-3">
          {PERMISSION_KEYS.map((key) => (
            <div key={key} className="flex gap-gutter-xs">
              <dt className="shrink-0 font-semibold text-on-surface">{PERMISSIONS[key].label}:</dt>
              <dd>{PERMISSIONS[key].description}</dd>
            </div>
          ))}
        </dl>
      </form>

      <ul className="flex flex-col divide-y divide-outline-variant">
        {people.map((manager) => {
          const name = nameOf(manager);
          const isMe = manager.id === currentUserId;
          return (
            <li
              key={manager.id}
              className="flex flex-col gap-gutter-md px-gutter-lg py-gutter-md lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex min-w-0 items-center gap-gutter-sm">
                <UserAvatar name={name} src={manager.profile} className="size-11" />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-gutter-xs type-title-md text-on-surface">
                    <span className="min-w-0 wrap-break-word">{name}</span>
                    {isMe && <span className="badge badge-sport">You</span>}
                  </p>
                  <p className="type-body wrap-anywhere text-on-surface-variant">{manager.email}</p>
                </div>
              </div>

              {isMe ? (
                // Another admin has to change your access, so you can't lock yourself out by mistake.
                <div className="flex flex-wrap gap-gutter-xs">
                  {PERMISSION_KEYS.filter((key) => manager.roles.includes(key)).map((key) => (
                    <span key={key} className="badge badge-gold">
                      {PERMISSIONS[key].label}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <fieldset className="flex flex-wrap gap-gutter-md">
                    <legend className="sr-only">Access for {name}</legend>
                    {PERMISSION_KEYS.map((key) => {
                      const checked = manager.roles.includes(key);
                      const isOnlyOne = checked && manager.roles.length === 1;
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
                            onChange={() =>
                              run(() => setPermissionAction(slug, manager.id, key, !checked), {
                                success: "Access updated.",
                              })
                            }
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
                    onConfirm={() =>
                      run(() => removeManagerAction(slug, manager.id), { success: `${name} removed.` })
                    }
                  >
                    <UserMinus aria-hidden />
                  </ConfirmButton>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
