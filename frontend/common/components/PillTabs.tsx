"use client";

import { useId, useRef, useState } from "react";

export type PillTab = {
  id: string;
  label: string;
  /** A rendered icon, so server components can pass it. */
  icon: React.ReactNode;
  panel: React.ReactNode;
};

/** Pill tabs under a CoverCard. Hidden panels stay mounted, so half-filled forms aren't lost. */
export function PillTabs({ label, tabs: items, initialTab }: { label: string; tabs: PillTab[]; initialTab?: string }) {
  const [active, setActive] = useState(initialTab ?? items[0].id);
  const baseId = useId();
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabs = items.map(({ id }) => id);

  function handleKeyDown(event: React.KeyboardEvent) {
    const index = tabs.indexOf(active);
    const next = {
      ArrowRight: tabs[(index + 1) % tabs.length],
      ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length],
      Home: tabs[0],
      End: tabs[tabs.length - 1],
    }[event.key];
    if (!next) return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }

  return (
    <div className="flex flex-col gap-gutter-lg bg-surface-container-low pt-gutter-lg pb-gutter-xl">
      <div className="page-container overflow-x-auto">
        <div
          role="tablist"
          aria-label={label}
          onKeyDown={handleKeyDown}
          className="inline-flex gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest p-1"
        >
          {items.map(({ id, label, icon }) => (
            <button
              key={id}
              ref={(node) => {
                buttons.current[id] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-${id}-tab`}
              aria-controls={`${baseId}-${id}`}
              aria-selected={active === id}
              tabIndex={active === id ? 0 : -1}
              onClick={() => setActive(id)}
              className="inline-flex h-10 cursor-pointer items-center gap-gutter-xs rounded-full px-gutter-md type-label whitespace-nowrap text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-selected:bg-primary aria-selected:text-on-primary"
            >
              <span className="hidden sm:block [&_svg]:size-4.5" aria-hidden>
                {icon}
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>
      {items.map(({ id, panel }) => (
        <div
          key={id}
          role="tabpanel"
          id={`${baseId}-${id}`}
          aria-labelledby={`${baseId}-${id}-tab`}
          hidden={active !== id}
          className="page-container"
        >
          {panel}
        </div>
      ))}
    </div>
  );
}
