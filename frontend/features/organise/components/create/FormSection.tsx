type FormSectionProps = {
  id: string;
  /** "01", "02"… */
  number: string;
  title: string;
  description: string;
  badge: React.ReactNode;
  children: React.ReactNode;
};

/** Numbered card of the create form. The summary links to its `id`. */
export function FormSection({ id, number, title, description, badge, children }: FormSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant px-gutter-md py-gutter-md sm:px-gutter-lg">
        <div className="flex min-w-0 flex-1 items-center gap-gutter-sm">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary type-mono text-on-primary"
            aria-hidden
          >
            {number}
          </span>
          <div className="min-w-0">
            <h2 id={`${id}-heading`} className="type-title-lg text-on-surface">
              {title}
            </h2>
            <p className="text-label-sm text-on-surface-variant">{description}</p>
          </div>
        </div>
        <span className="badge gap-1.5 border border-outline-variant bg-surface-container-lowest tabular-nums text-primary">
          {badge}
        </span>
      </header>
      <div className="grid grid-cols-1 gap-gutter-md p-gutter-md sm:p-gutter-lg md:grid-cols-12">{children}</div>
    </section>
  );
}
