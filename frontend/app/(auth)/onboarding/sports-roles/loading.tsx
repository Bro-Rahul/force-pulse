import { OnboardingStepper } from "@/features/onboarding/components/OnboardingStepper";
import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/lib/utils";

function Bone({ className }: { className?: string }) {
    return <Skeleton className={cn("motion-reduce:animate-none", className)} />;
}

const SPORT_CHIPS = ["w-24", "w-28", "w-32"];
const ROLE_CHIPS = ["w-32", "w-20", "w-24", "w-28"];

const loading = () => {
    return (
        <>
            {/* The stepper is static, so show it right away */}
            <OnboardingStepper current={3} />

            <section
                role="status"
                aria-busy="true"
                aria-label="Loading sports and roles"
                className="flex flex-col gap-gutter-lg overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-card sm:p-gutter-xl"
            >
                <span className="sr-only">Loading sports and playing roles…</span>

                {/* Header: fixed text */}
                <div className="flex items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
                    <div>
                        <h2 className="type-title-lg text-on-surface">Select Your Sports & Playing Roles</h2>
                        <p className="text-label-sm text-on-surface-variant">
                            Choose one or more sports and your preferred roles for player auctions
                        </p>
                    </div>
                </div>

                {/* 1. Sport chips */}
                <div className="flex flex-col gap-1.5">
                    <span className="type-label text-on-surface">Sport *</span>
                    <div className="flex flex-wrap gap-gutter-sm">
                        {SPORT_CHIPS.map((w, i) => (
                            <Bone key={i} className={cn("h-9 rounded-full", w)} />
                        ))}
                    </div>
                </div>

                {/* 2. Role chips, with one nested sub-role row */}
                <div className="flex flex-col gap-1.5">
                    <Bone className="h-5 w-56 max-w-full" />
                    <div className="flex flex-col gap-gutter-sm">
                        <div className="flex flex-wrap gap-gutter-sm">
                            {ROLE_CHIPS.map((w, i) => (
                                <Bone key={i} className={cn("h-9 rounded-full", w)} />
                            ))}
                        </div>
                        <div className="flex flex-col gap-gutter-xs border-l-2 border-outline-variant pl-gutter-md">
                            <Bone className="h-4 w-24" />
                            <div className="flex flex-wrap gap-gutter-sm">
                                <Bone className="h-9 w-28 rounded-full" />
                                <Bone className="h-9 w-32 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Summary strip */}
                <div className="flex flex-col justify-between gap-gutter-xs rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md sm:flex-row sm:items-center">
                    <Bone className="h-5 w-52 max-w-full" />
                    <span className="text-label-sm text-primary">You can edit these anytime in your profile</span>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md">
                    <Bone className="h-10 w-24 rounded-lg" />
                    <div className="flex items-center gap-gutter-md">
                        <span className="hidden text-label-sm text-on-surface-variant sm:inline">Step 3 of 3</span>
                        <Bone className="h-10 w-56 rounded-lg" />
                    </div>
                </div>
            </section>
        </>
    )
}

export default loading
