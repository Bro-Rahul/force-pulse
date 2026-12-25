"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { groupDigits, parseRupees, rupees } from "@/common/services/money.service";
import { type PanelProps } from "./panel";

/** The price the auctioneer asks for: one bid step up or down, or any amount typed in. */
export function AskingPrice({ auction, pending, send }: PanelProps) {
  const [typed, setTyped] = useState("");
  const amount = parseRupees(typed);
  const nextBid = auction.nextBid ?? 0;
  const error = typed && (amount === null || amount < nextBid) ? `Enter ${rupees(nextBid)} or more` : undefined;
  const { asking, raiseTo, lowerTo } = auction;

  const step = (to: number | null, label: string, icon: React.ReactNode) => (
    <Button
      type="button"
      size="lg"
      variant="outline"
      className="shrink-0 [&_svg]:size-6"
      disabled={pending || to === null}
      aria-label={to === null ? label : `${label} to ${rupees(to)}`}
      onClick={() => to !== null && send({ action: "ASK", amount: to })}
    >
      {icon}
    </Button>
  );

  return (
    <div className="flex flex-col gap-gutter-md">
      <div role="group" aria-label="Asking price" className="flex items-center justify-between gap-gutter-sm">
        {step(lowerTo, "Decrease", <Minus aria-hidden />)}
        <p role="status" className="min-w-0 text-center">
          <span className="block text-label-sm text-on-surface-variant">Asking price</span>
          <span className="block font-mono text-headline-md font-semibold break-all tabular-nums text-primary">
            {rupees(asking ?? 0)}
          </span>
        </p>
        {step(raiseTo, "Increase", <Plus aria-hidden />)}
      </div>
      <form
        className="flex items-start gap-gutter-sm"
        onSubmit={(event) => {
          event.preventDefault();
          if (amount !== null && !error) send({ action: "ASK", amount }, () => setTyped(""));
        }}
      >
        <TextField
          label="Ask for another amount (₹)"
          mono
          inputMode="numeric"
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={() => amount !== null && setTyped(groupDigits(amount))}
          error={error}
          className="flex-1"
        />
        <Button type="submit" variant="outline" className="mt-6" disabled={pending || amount === null || Boolean(error)}>
          Set
        </Button>
      </form>
    </div>
  );
}
