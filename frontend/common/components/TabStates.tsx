import { Skeleton } from "@/common/components/ui/skeleton";

/** Centred message in a tab's card: nothing here yet, or it couldn't be loaded. */
export function TabMessage({ children, alert }: { children: React.ReactNode; alert?: boolean }) {
  return (
    <p
      role={alert ? "alert" : undefined}
      className="mx-auto max-w-prose p-gutter-xl text-center type-body text-on-surface-variant"
    >
      {children}
    </p>
  );
}

export function TabSkeleton() {
  return <Skeleton role="status" aria-label="Loading" className="h-80 rounded-2xl bg-surface-container-high motion-reduce:animate-none" />;
}
