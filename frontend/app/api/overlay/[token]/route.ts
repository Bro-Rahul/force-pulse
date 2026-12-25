import { openOverlayStream } from "@/features/auctions/repository/liveAuction.repo";

const headers = { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" };

/** Live updates for the overlay, passed on from the backend so the overlay only needs this site's address. */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  try {
    const stream = await openOverlayStream(token, request.signal);
    if (stream.ok) return new Response(stream.body, { headers });
    // EventSource hides status codes, so a link that was reset is told apart by its own event.
    if (stream.status === 404) return new Response("event: gone\ndata: {}\n\n", { headers });
  } catch {
    // Falls through: the overlay tries again by itself.
  }
  return new Response("Can't reach the server.", { status: 502 });
}
