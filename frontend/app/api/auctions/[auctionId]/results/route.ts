import { downloadFromBackend } from "@/common/repository/downloadFromBackend";

/** The results as an Excel file; the backend checks the user owns the auction. */
export async function GET(_request: Request, { params }: { params: Promise<{ auctionId: string }> }) {
  const { auctionId } = await params;
  if (!/^\d{1,15}$/.test(auctionId)) return new Response("This file isn't available.", { status: 404 });
  return downloadFromBackend(`/auctions/${auctionId}/results.xlsx`);
}
