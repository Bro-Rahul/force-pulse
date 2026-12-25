import { cache } from "react";
import { requireSessionUser } from "@/common/data";
import { listManagedTournaments } from "@/features/tournaments/repository/tournaments.repo";

/** The user's own tournaments. Reads the session cookie, so render it inside <Suspense>. */
export const getManagedTournaments = cache(
  async () => (await listManagedTournaments((await requireSessionUser()).token)) ?? [],
);
