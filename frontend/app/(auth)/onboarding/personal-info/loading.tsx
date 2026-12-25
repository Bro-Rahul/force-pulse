import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/lib/utils";

function Bone({ className }: { className?: string }) {
    return <Skeleton className={cn("motion-reduce:animate-none", className)} />;
}

const FIELD_LABELS = ["w-36", "w-24", "w-16"];


const loading = () => {
    return (
        <section
            role="status"
            aria-busy="true"
            aria-label="Loading personal details"
            className="flex flex-col gap-gutter-lg overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-card sm:p-gutter-xl"
        >
            <span className="sr-only">Loading your personal details…</span>

            {/* Header: the title and description are fixed text, so show them right away */}
            <div className="flex items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
                <div>
                    <h2 className="type-title-lg text-on-surface">Personal & Account Details</h2>
                    <p className="text-label-sm text-on-surface-variant">
                        Your Google account is linked; confirm your display name and gender
                    </p>
                </div>
                <Bone className="h-7 w-16 shrink-0 rounded-full" />
            </div>

            {/* Google account row */}
            <div className="flex flex-col justify-between gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-gutter-md">
                    <Bone className="size-14 shrink-0 rounded-full" />
                    <div className="flex min-w-0 flex-col gap-gutter-xs">
                        <Bone className="h-4 w-24" />
                        <Bone className="h-5 w-48 max-w-full" />
                    </div>
                </div>
                <Bone className="h-7 w-40 self-start rounded-full sm:self-center" />
            </div>

            {/* Form fields */}
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
                {FIELD_LABELS.map((labelWidth, i) => (
                    <div key={i} className="flex flex-col gap-1.5">
                        <Bone className={cn("h-5", labelWidth)} />
                        <Bone className="h-11 w-full rounded-lg" />
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md">
                <span className="text-label-sm text-on-surface-variant">Step 1 of 3</span>
                <Bone className="h-10 w-48 rounded-lg" />
            </div>
        </section>
    )
}

export default loading
