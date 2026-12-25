import type { AuctionType } from "@/features/auctions/types/AuctionApiTypes";
import { BASE_URL } from "@/common/repository/baseUrl";

/** From the browser, through this site's own route, which adds the backend token. Null when it can't be loaded. */
export async function reloadAuction(id: number): Promise<AuctionType | null> {
  const response = await fetch(`/api/auctions/${id}`);
  return response.ok ? response.json() : null;
}

/** The backend's public event stream for one auction's live layout. Server only. */
export const openOverlayStream = (token: string, signal: AbortSignal) =>
  fetch(`${BASE_URL}/auction-overlays/${encodeURIComponent(token)}/stream`, { cache: "no-store", signal });
