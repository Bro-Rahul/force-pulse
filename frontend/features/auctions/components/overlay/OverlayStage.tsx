"use client";

import { useEffect, useState } from "react";
import { useOverlayStream } from "@/features/auctions/hooks/useOverlayStream";
import type { OverlayType } from "@/features/auctions/types/AuctionApiTypes";
import { GREEN_SCREEN, OVERLAY_HEIGHT, OVERLAY_WIDTH, OverlayPicture } from "@/features/auctions/components/OverlayPicture";

/** Fits the 1920 × 1080 picture into whatever size the window or browser source has. */
function useScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / OVERLAY_WIDTH, window.innerHeight / OVERLAY_HEIGHT));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return scale;
}

/** See-through picture to lay over a live stream. It never shows errors, because viewers would see them. */
export function OverlayStage({ token }: { token: string }) {
  const [overlay, setOverlay] = useState<OverlayType | null>(null);
  useOverlayStream(token, { onChange: setOverlay, onGone: () => setOverlay(null) });
  const scale = useScale();

  return (
    <main
      className="fixed inset-0 overflow-hidden"
      style={{ background: overlay?.look.live.greenScreen ? GREEN_SCREEN : undefined }}
    >
      <style>{"html, body { background: transparent !important; }"}</style>
      {overlay && <OverlayPicture overlay={overlay} scale={scale} />}
    </main>
  );
}
