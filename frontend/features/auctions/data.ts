import { cache } from "react";
import { notFound } from "next/navigation";
import { requireSessionUser } from "@/common/data";
import { ApiError } from "@/common/repository/apiErrors";
import { getAuction, listAuctions } from "@/features/auctions/repository/auctions.repo";

/** Server-only loaders for the auction pages. They read the session cookie, so render them inside <Suspense>. */

export const getMyAuctions = cache(async () => (await listAuctions((await requireSessionUser()).token)) ?? []);

/** One of the user's own auctions; anyone else's renders the not-found page. */
export const getMyAuction = cache(async (id: string) => {
  const { token } = await requireSessionUser();
  if (!/^\d{1,15}$/.test(id)) notFound();
  try {
    return await getAuction(Number(id), token);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) notFound();
    throw err;
  }
});
