import { useEffect, useState } from "react";
import { applyLiveMessages, type LiveMatchType } from "@/features/tournaments/services/liveMatch.service";
import type { LiveMessageType } from "@/features/tournaments/types/MatchApiTypes";

const RETRY_MS = 3000;

/**
 * Follows a match live, starting from what the page was rendered with. The first message has everything so far.
 * It reconnects by itself.
 */
export function useLiveMatch(matchId: number, initial: LiveMatchType) {
  const [live, setLive] = useState(initial);
  const [connection, setConnection] = useState<"connecting" | "open" | "gone">("connecting");

  useEffect(() => {
    let source: EventSource;
    let retry: ReturnType<typeof setTimeout> | undefined;

    function connect() {
      source = new EventSource(`/api/matches/${matchId}/live`);
      source.onmessage = ({ data }) => {
        setConnection("open");
        const messages: LiveMessageType[] = JSON.parse(data);
        setLive((current) => applyLiveMessages(current, messages));
      };
      // Reconnecting goes on from the last message, so there may be nothing new to receive.
      source.onopen = () => setConnection("open");
      source.addEventListener("gone", () => {
        source.close();
        setConnection("gone");
      });
      // Browsers reconnect by themselves after a dropped connection, but not after an error page.
      source.onerror = () => {
        setConnection("connecting");
        if (source.readyState === EventSource.CLOSED) retry = setTimeout(connect, RETRY_MS);
      };
    }

    connect();
    return () => {
      clearTimeout(retry);
      source.close();
    };
  }, [matchId]);

  return { ...live, connection };
}
