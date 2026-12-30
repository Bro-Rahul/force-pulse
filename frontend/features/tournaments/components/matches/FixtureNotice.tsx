import { Network } from "lucide-react";

/** Stands in for the fixture generator while fixtures can't be generated, and says why. */
export function FixtureNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-gutter-md border-b border-outline-variant p-gutter-lg">
      <Network className="size-5 shrink-0 text-on-surface-variant" aria-hidden />
      <div className="min-w-0">
        <h3 className="type-title-md text-on-surface">Generate fixtures</h3>
        <p className="text-label-sm text-on-surface-variant">{children}</p>
      </div>
    </div>
  );
}
