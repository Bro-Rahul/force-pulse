import { Fragment } from "react";

type HeaderStatsProps = {
  /** The first one is highlighted in gold. */
  stats: { label: string; value: React.ReactNode }[];
};

/** Counts on the right of a page's green header band. */
export function HeaderStats({ stats }: HeaderStatsProps) {
  return (
    <dl className="flex shrink-0 flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm self-start rounded-xl border border-inverse-primary/25 bg-primary-container px-gutter-lg py-gutter-md text-on-primary-container md:self-auto">
      {stats.map(({ label, value }, index) => (
        <Fragment key={label}>
          {index > 0 && <div className="hidden h-8 w-px bg-inverse-primary/25 sm:block" aria-hidden />}
          <div className="flex flex-col">
            <dt className="text-label-sm text-on-primary-container/80">{label}</dt>
            <dd className={index === 0 ? "type-mono text-secondary-container" : "type-mono"}>{value}</dd>
          </div>
        </Fragment>
      ))}
    </dl>
  );
}
