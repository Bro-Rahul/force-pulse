import { useId } from "react";
import type { LucideIcon } from "lucide-react";

type TeamSectionCardProps = {
  title: string;
  icon: LucideIcon;
  description?: string;
  /** Pill next to the title (count, access level…). */
  badge?: React.ReactNode;
  /** Button on the right of the header band. */
  action?: React.ReactNode;
  children: React.ReactNode;
};

/** White card like the profile's: icon tile, title, badge, hint and action above its content. */
export function TeamSectionCard({ title, icon: Icon, description, badge, action, children }: TeamSectionCardProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant px-gutter-lg py-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-variant text-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-gutter-sm gap-y-gutter-xs">
              <h2 id={headingId} className="type-title-lg text-on-surface">
                {title}
              </h2>
              {badge}
            </div>
            {description && <p className="text-label-sm text-on-surface-variant">{description}</p>}
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

/** White outlined pill used for counts in a section header. */
export function CountBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="badge border border-outline-variant bg-surface-container-lowest font-mono tabular-nums text-primary">
      {children}
    </span>
  );
}
