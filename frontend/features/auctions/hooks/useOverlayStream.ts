import { useEffect, useEffectEvent, useState } from "react";
import type { OverlayType } from "@/features/auctions/types/AuctionApiTypes";

const RETRY_MS = 3000;

type Handlers = {
  /** Gets the state on connecting, and after every change. */
  onChange: (overlay: OverlayType) => void;
  /** The link was replaced, or the auction deleted. */
  onGone: () => void;
};

/** Follows an auction live. Returns whether it's connected; it reconnects by itself. */
export function useOverlayStream(token: string, { onChange, onGone }: Handlers) {
  const [connected, setConnected] = useState(false);
  const handleChange = useEffectEvent(onChange);
  const handleGone = useEffectEvent(onGone);

  useEffect(() => {
    let source: EventSource;
    let retry: ReturnType<typeof setTimeout> | undefined;

    function connect() {
      source = new EventSource(`/api/overlay/${encodeURIComponent(token)}`);
      source.onmessage = (event) => {
        setConnected(true);
        handleChange(JSON.parse(event.data));
      };
      source.addEventListener("gone", () => {
        source.close();
        setConnected(false);
        handleGone();
      });
      // Browsers reconnect by themselves after a dropped connection, but not after an error page.
      source.onerror = () => {
        setConnected(false);
        if (source.readyState === EventSource.CLOSED) retry = setTimeout(connect, RETRY_MS);
      };
    }

    connect();
    return () => {
      clearTimeout(retry);
      source.close();
    };
  }, [token]);

  return connected;
}
