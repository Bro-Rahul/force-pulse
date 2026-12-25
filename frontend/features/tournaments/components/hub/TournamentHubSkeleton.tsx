import { Skeleton } from "@/common/components/ui/skeleton";

const BLOCK = "bg-surface-container-high motion-reduce:animate-none";

/** The filter bar and four cards, while the lists load. */
export function TournamentHubSkeleton() {
  return (
    <div role="status" aria-label="Loading tournaments">
      <div className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="page-container flex flex-col gap-gutter-md py-gutter-md">
          <Skeleton className={`h-14 max-w-md rounded-xl ${BLOCK}`} />
          <Skeleton className={`h-10 max-w-xl rounded-full ${BLOCK}`} />
        </div>
      </div>
      <div className="page-container grid grid-cols-1 gap-gutter-lg py-gutter-xl md:grid-cols-2">
        {[1, 2, 3, 4].map((card) => (
          <Skeleton key={card} className={`h-96 rounded-xl ${BLOCK}`} />
        ))}
      </div>
    </div>
  );
}
