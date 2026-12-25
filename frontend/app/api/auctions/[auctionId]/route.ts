import { downloadFromBackend } from "@/common/repository/downloadFromBackend";

/** The auction as JSON, for the host screen to reload; the backend checks the user owns it. */
export async function GET(_request: Request, { params }: { params: Promise<{ auctionId: string }> }) {
  const { auctionId } = await params;
  if (!/^\d{1,15}$/.test(auctionId)) return new Response("This auction doesn't exist.", { status: 404 });
  return downloadFromBackend(`/auctions/${auctionId}`);
}
