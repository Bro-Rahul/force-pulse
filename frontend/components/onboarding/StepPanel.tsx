type StepPanelProps = {
  title: string;
  description: string;
  badge?: React.ReactNode;
  /** Omit when the footer lives inside a form among the children (use <StepPanelFooter> there). */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/** The white onboarding card: header row, fields, and a footer action row. */
export function StepPanel({ title, description, badge, footer, children }: StepPanelProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-gutter-lg overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-card sm:p-gutter-xl"
    >
      <div className="flex items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div>
          <h2 className="type-title-lg text-on-surface">{title}</h2>
          <p className="text-label-sm text-on-surface-variant">{description}</p>
        </div>
        {badge}
      </div>

      {children}

      {footer && <StepPanelFooter>{footer}</StepPanelFooter>}
    </section>
  );
}

/** The panel's bottom action row (step count + CTA). Use it directly inside a form so its submit button is part of that form. */
export function StepPanelFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md">
      {children}
    </div>
  );
}
