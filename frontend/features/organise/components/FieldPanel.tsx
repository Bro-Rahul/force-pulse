type FieldPanelProps = {
  title: string;
  /** Shown on the right of the title bar. */
  action?: React.ReactNode;
  children: React.ReactNode;
};

/** Tinted box that sets a group of fields apart, across a 12-column grid. */
export function FieldPanel({ title, action, children }: FieldPanelProps) {
  return (
    <div
      role="group"
      aria-label={title}
      className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low md:col-span-12"
    >
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant/60 px-gutter-md py-gutter-sm">
        <span className="text-label-sm tracking-wider text-primary uppercase">{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}
