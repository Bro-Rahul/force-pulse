import { downloadFromBackend } from "@/common/repository/downloadFromBackend";

/** An Excel file to fill in with players, with a column for each of the auction's player fields. */
export async function GET(_request: Request, { params }: { params: Promise<{ auctionId: string }> }) {
  const { auctionId } = await params;
  if (!/^\d{1,15}$/.test(auctionId)) return new Response("This file isn't available.", { status: 404 });
  return downloadFromBackend(`/auctions/${auctionId}/player-template.xlsx`);
}
