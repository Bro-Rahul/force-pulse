import { Cast, ExternalLink, Gavel, Mic } from "lucide-react";
import { ROUTES } from "@/common/constants/routes";

/** The three screens of a live auction. Each opens in its own tab, to put on a different monitor or device. */
export function AuctionScreens({ auctionId, overlayToken }: { auctionId: number; overlayToken: string }) {
  const screens = [
    {
      title: "Control screen",
      text: "For the operator. Bring on players, enter bids, and mark them sold or unsold.",
      href: ROUTES.auctions.control(auctionId),
      icon: Gavel,
    },
    {
      title: "Host screen",
      text: "For the auctioneer. Shows the player, bid, next bid and purses in large text.",
      href: ROUTES.auctions.host(auctionId),
      icon: Mic,
    },
    {
      title: "Live layout",
      text: "For viewers. A see-through layer for OBS and other streaming apps.",
      href: ROUTES.auctions.overlay(overlayToken),
      icon: Cast,
    },
  ];
  return (
    <section aria-label="Live screens" className="bg-surface-container-low pt-gutter-lg">
      <ul className="page-container grid grid-cols-1 gap-gutter-md md:grid-cols-3">
        {screens.map(({ title, text, href, icon: Icon }) => (
          <li key={title}>
            <a href={href} target="_blank" rel="noreferrer" className="card-interactive h-full">
              <span className="flex items-center gap-gutter-sm">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                <span className="flex-1 type-title-lg text-on-surface">{title}</span>
                <ExternalLink className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </span>
              <span className="type-body text-on-surface-variant">{text}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
