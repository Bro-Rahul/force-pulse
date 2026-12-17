import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("motion-reduce:animate-none", className)} />;
}

/** Card shell with a header band, matching ProfileSectionCard. */
function CardBones({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-card">
      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant bg-surface-variant px-gutter-lg py-gutter-md">
        <span className="type-title-lg text-on-surface">{title}</span>
        <Bone className="size-9 rounded-full" />
      </div>
      <div className="p-gutter-lg">{children}</div>
    </div>
  );
}

function FieldBones({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 gap-gutter-md">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <Bone className="h-4 w-16" />
          <Bone className="h-5 w-28 max-w-full" />
        </div>
      ))}
    </div>
  );
}

export function PersonalDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading personal details" className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <span className="sr-only">Loading personal details…</span>
      <CardBones title="Personal & account">
        <FieldBones count={5} />
      </CardBones>
      <CardBones title="Location">
        <FieldBones count={3} />
      </CardBones>
      <CardBones title="Guardian contact">
        <FieldBones count={1} />
      </CardBones>
    </div>
  );
}

const CHIPS = ["w-24", "w-28", "w-32", "w-24"];

export function SportsRolesSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading sports roles">
      <span className="sr-only">Loading sports and playing roles…</span>
      <CardBones title="Sports & playing roles">
        <div className="flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <Bone className="h-20 rounded-xl" />
            <Bone className="h-20 rounded-xl" />
          </div>
          <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-lg">
            <Bone className="h-6 w-56 max-w-full" />
            <div className="flex flex-wrap gap-gutter-sm">
              {CHIPS.map((w, i) => (
                <Bone key={i} className={cn("h-9 rounded-full", w)} />
              ))}
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              {CHIPS.slice(0, 3).map((w, i) => (
                <Bone key={i} className={cn("h-9 rounded-full", w)} />
              ))}
            </div>
            <div className="flex justify-between border-t border-outline-variant pt-gutter-sm">
              <Bone className="h-5 w-48" />
              <Bone className="h-10 w-44 rounded-lg" />
            </div>
          </div>
        </div>
      </CardBones>
    </div>
  );
}
