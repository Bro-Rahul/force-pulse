import { openMatchStream } from "@/features/tournaments/repository/matches.repo";

const headers = { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" };

/** Live events of one match, passed on from the backend so viewers only need this site's address. */
export async function GET(request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  try {
    const stream = await openMatchStream(matchId, request.headers.get("last-event-id"), request.signal);
    if (stream.ok) return new Response(stream.body, { headers });
    // EventSource hides status codes, so a deleted match is told apart by its own event.
    if (stream.status === 404) return new Response("event: gone\ndata: {}\n\n", { headers });
  } catch {
    // Falls through: the page tries again by itself.
  }
  return new Response("Can't reach the server.", { status: 502 });
}
