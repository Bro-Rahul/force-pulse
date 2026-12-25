import Image from "next/image";
import { images } from "@/common/constants/images";

/** Page header: a stadium cover with a white card overlapping it. `coverLink` sits on the cover, e.g. a back link. */
export function CoverCard({ coverLink, children }: { coverLink?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-surface-container-low">
      <div className="relative h-36 overflow-hidden bg-primary sm:h-48">
        <Image {...images.heroScreenImage} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-primary/70" aria-hidden />
        {coverLink && <div className="page-container relative pt-gutter-md sm:pt-gutter-lg">{coverLink}</div>}
      </div>
      <div className="page-container relative -mt-16 sm:-mt-20">
        <div className="flex flex-col gap-gutter-lg rounded-2xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-card md:flex-row md:items-center md:justify-between">
          {children}
        </div>
      </div>
    </div>
  );
}

/** Row of counts on the right of a CoverCard. */
export function CoverStats({ stats }: { stats: { label: string; value: number }[] }) {
  return (
    <dl className="grid shrink-0 auto-cols-fr grid-flow-col divide-x divide-outline-variant rounded-xl bg-surface-container-low py-gutter-md">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse items-center px-gutter-md sm:px-gutter-lg">
          <dt className="text-label-sm text-on-surface-variant">{label}</dt>
          <dd className="type-headline-md tabular-nums text-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
