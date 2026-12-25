import { Lock } from "lucide-react";

/** Tells players why a section has no buttons. */
export function AdminOnlyNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-gutter-sm border-b border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-sm text-label-sm text-on-surface-variant">
      <Lock className="size-4.5 shrink-0 text-primary" aria-hidden />
      {children}
    </p>
  );
}
