import { UserAvatar } from "@/common/components/UserAvatar";
import { PERMISSION_KEYS, PERMISSIONS } from "@/features/tournaments/constants/tournaments";
import type { TournamentManagerType } from "@/features/tournaments/types/TournamentApiTypes";
import { AddManagerForm } from "./AddManagerForm";
import { ManagerControls } from "./ManagerControls";

type ManageAccessProps = {
  slug: string;
  managers: TournamentManagerType[];
  currentUserId: number;
};

/** Admins only: add people by email, change what they can do, or remove them. */
export function ManageAccess({ slug, managers, currentUserId }: ManageAccessProps) {
  const nameOf = (manager: TournamentManagerType) => manager.username || manager.email;
  const people = [...managers].sort(
    (a, b) =>
      Number(b.id === currentUserId) - Number(a.id === currentUserId) || nameOf(a).localeCompare(nameOf(b)),
  );

  return (
    <div className="flex flex-col divide-y divide-outline-variant">
      <AddManagerForm slug={slug} />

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
                <ManagerControls slug={slug} userId={manager.id} name={name} roles={manager.roles} />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
