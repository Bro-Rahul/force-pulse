import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/lib/utils";

function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("motion-reduce:animate-none", className)} />;
}

/** Card shell matching ProfileSectionCard. */
function CardBones({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-gutter-lg rounded-2xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-card">
      <div className="flex items-center gap-gutter-sm">
        <Bone className="size-10 rounded-xl" />
        <span className="type-title-lg text-on-surface">{title}</span>
      </div>
      {children}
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

export function OverviewSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading profile overview" className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
      <div className="flex flex-col gap-gutter-lg lg:col-span-2">
        <CardBones title="My sports">
          <Bone className="h-20 rounded-xl" />
        </CardBones>
        <CardBones title="My teams">
          <Bone className="h-20 rounded-xl" />
        </CardBones>
      </div>
      <CardBones title="Contact">
        <FieldBones count={3} />
      </CardBones>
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
