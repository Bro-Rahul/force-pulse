import { UserAvatar } from "@/common/components/UserAvatar";

type PlayerRowProps = {
  name: string;
  avatar?: string | null;
  badges?: React.ReactNode;
  /** Line under the name. */
  detail: React.ReactNode;
  /** Controls on the right. */
  children?: React.ReactNode;
};

/** One player in the roster or the invites list. */
export function PlayerRow({ name, avatar, badges, detail, children }: PlayerRowProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-3">
      <div className="flex min-w-0 items-center gap-gutter-sm">
        <UserAvatar name={name} src={avatar} className="size-9" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-gutter-sm gap-y-gutter-xs">
            <span className="min-w-0 type-title-md wrap-break-word text-on-surface">{name}</span>
            {badges}
          </p>
          <p className="text-label-sm text-on-surface-variant">{detail}</p>
        </div>
      </div>
      {children && <div className="flex w-full flex-wrap items-center gap-gutter-sm md:w-auto md:justify-end">{children}</div>}
    </li>
  );
}
