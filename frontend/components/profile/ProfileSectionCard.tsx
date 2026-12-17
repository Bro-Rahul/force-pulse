import { useId } from "react";
import { Pencil, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ProfileSectionCardProps = {
  title: string;
  icon: LucideIcon;
  description?: string;
  /** Shows the round pencil button; hidden while the section is being edited. */
  onEdit?: () => void;
  editLabel?: string;
  children: React.ReactNode;
};

/** White profile card with a tinted header band (title + optional edit button), as in the Stitch profile screens. */
export function ProfileSectionCard({ title, icon: Icon, description, onEdit, editLabel, children }: ProfileSectionCardProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card"
    >
      <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant px-gutter-lg py-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <Icon className="size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 id={headingId} className="type-title-lg text-on-surface">
              {title}
            </h2>
            {description && <p className="text-label-sm text-on-surface-variant">{description}</p>}
          </div>
        </div>
        {onEdit && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={editLabel ?? `Edit ${title.toLowerCase()}`}
            onClick={onEdit}
            className="size-9 rounded-full text-primary hover:bg-primary hover:text-on-primary"
          >
            <Pencil aria-hidden />
          </Button>
        )}
      </header>
      {children}
    </section>
  );
}

/** One label/value pair in a card's read view. */
export function DetailItem({
  label,
  value,
  mono,
  className,
}: {
  label: string;
  value?: React.ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <dt className="text-label-sm text-on-surface-variant">{label}</dt>
      <dd className={mono ? "break-words type-mono text-on-surface" : "break-words type-body font-medium text-on-surface"}>
        {value || <span className="font-normal text-on-surface-variant">Not added</span>}
      </dd>
    </div>
  );
}

/** Cancel + Save row at the bottom of an edit form. */
export function EditFormActions({ onCancel, saving }: { onCancel: () => void; saving: boolean }) {
  return (
    <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
      <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
        Cancel
      </Button>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
